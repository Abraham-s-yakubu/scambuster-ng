import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Lightbulb } from 'lucide-react';
import scenarioIndex from './data/scenarioIndex.json';
import {
  PRACTICE_MODES,
  REVIEW_MODE,
  DEFAULT_ROUND_SIZE,
  FOCUS_ROUND_SIZE,
  buildSessionDeck,
  shuffleArray,
} from './utils/deck';
import { buildCourse, allLessons } from './utils/course';
import {
  emptyProgress,
  sanitizeProgress,
  recordLesson,
  recordPractice,
  getStreak,
  getNextLesson,
  getTotals,
  isLessonUnlocked,
  dayKey,
} from './utils/progress';
import {
  emptyState as emptySrs,
  startRound as startSrsRound,
  recordResult as recordSrsResult,
  getDueIds,
  getReviewIds,
  sanitizeState as sanitizeSrs,
} from './utils/srs';
import {
  INITIAL_TRUST_SCORE,
  computeScoreDelta,
  clampScore,
  getRankLabel,
  getRankId,
} from './utils/scoring';
import HomeHeader from './components/HomeHeader';
import RoundBar from './components/RoundBar';
import TabBar from './components/TabBar';
import LearnScreen from './components/LearnScreen';
import YouScreen from './components/YouScreen';
import LessonResults from './components/LessonResults';
import LazyAnalystPanel from './components/LazyAnalystPanel';
import LeaveRoundDialog from './components/LeaveRoundDialog';
import ModalSkeleton from './components/ModalSkeleton';
import { morph } from './utils/motion';
import { shareOrigin, buildChallengeUrl, parseChallenge, challengeMessage } from './utils/challenge';
import { useLanguage } from './i18n/LanguageContext';
import { readLowData } from './utils/prefs';
import DeviceFrame from './components/DeviceFrame';
import FeedbackModal from './components/FeedbackModal';
import WelcomeTutorialModal from './components/WelcomeTutorialModal';
import DecisionPanel from './components/DecisionPanel';
import MobileActionBar from './components/MobileActionBar';
import OfflineBanner from './components/OfflineBanner';
import { analytics } from './utils/analytics';
import { useClock } from './hooks/useClock';

// Screens that are not needed on the first paint load on demand. The service
// worker saves these chunks when it installs, so they still open offline.
const loaders = [
  () => import('./components/SafetyGuideModal'),
  () => import('./components/MessageCheckerModal'),
  () => import('./components/ScammedHelpModal'),
  () => import('./components/ResultsScreen'),
];
const [loadGuide, loadChecker, loadHelp, loadResults] = loaders;
const SafetyGuideModal = lazy(loadGuide);
const ResultsScreen = lazy(loadResults);
const MessageCheckerModal = lazy(loadChecker);
const ScammedHelpModal = lazy(loadHelp);

const STORAGE_KEY = 'scambuster_ng_stats_v1';
// Bumped to v2 when the message checker and scam-recovery guide were added, so
// returning players see the updated tutorial once.
const TUTORIAL_KEY = 'scambuster_ng_tutorial_seen_v2';
const SRS_KEY = 'scambuster_ng_srs_v1';
const PROGRESS_KEY = 'scambuster_ng_course_v1';
// The home screen only needs a light index of the cases. The full text of the
// 52 cases (about 30 KB compressed) loads when the first round starts, or when
// the app is idle, so the first page load stays small.
const ARCHIVE_SIZE = scenarioIndex.length;
let scenariosCache = null;
let scenariosPromise = null;
const loadScenarios = () => {
  scenariosPromise ??= import('./data/scenarios.json').then((m) => {
    scenariosCache = m.default;
    return scenariosCache;
  });
  return scenariosPromise;
};
const COURSE = buildCourse(scenarioIndex);
const LESSON_IDS = new Set(allLessons(COURSE).map((l) => l.id));
const VALID_IDS = new Set(scenarioIndex.map((s) => s.id));

function hasSeenTutorial() {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1';
  } catch {
    return false;
  }
}

function loadSrs() {
  try {
    return sanitizeSrs(JSON.parse(localStorage.getItem(SRS_KEY)), VALID_IDS);
  } catch {
    return emptySrs();
  }
}

function saveSrs(state) {
  try {
    localStorage.setItem(SRS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function loadProgress() {
  try {
    return sanitizeProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY)), LESSON_IDS);
  } catch {
    return emptyProgress();
  }
}

function saveProgress(state) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

function loadSavedStats() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bestScore: 0, roundsCompleted: 0, seenIds: [] };
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      roundsCompleted: Number(parsed.roundsCompleted) || 0,
      // Drop IDs of scenarios that were renamed or removed since the stats were saved.
      seenIds: Array.isArray(parsed.seenIds)
        ? parsed.seenIds.filter((id) => VALID_IDS.has(id))
        : [],
    };
  } catch {
    return { bestScore: 0, roundsCompleted: 0, seenIds: [] };
  }
}

function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const { t } = useLanguage();
  const [savedStats, setSavedStats] = useState(loadSavedStats);
  const [seenIds, setSeenIds] = useState(() => new Set(savedStats.seenIds));
  const [practiceMode, setPracticeMode] = useState('all');
  // Spaced repetition: starting the app starts a round, so the counter moves on.
  const [srs, setSrs] = useState(() => startSrsRound(loadSrs()));
  // The deck of the round in progress. Empty until a lesson or practice round starts.
  const [sessionDeck, setSessionDeck] = useState([]);
  // Scenarios in the current deck that the player has missed before.
  const [revisitIds, setRevisitIds] = useState(() => new Set());
  const [view, setView] = useState('learn'); // 'learn' | 'you' | 'play'
  const [activeLesson, setActiveLesson] = useState(null);
  const [roundOutcome, setRoundOutcome] = useState(null);
  const [progress, setProgress] = useState(loadProgress);
  const [showLeave, setShowLeave] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  // A friend's score from a shared link (?c=4-6). Only the two numbers are read.
  const [challenge, setChallenge] = useState(() => {
    const c = parseChallenge(window.location.search);
    if (c) {
      analytics.track('challenge-opened');
      // Remove it from the address bar so a reload or a re-share does not repeat it.
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    }
    return c;
  });
  const [challengeRound, setChallengeRound] = useState(false);
  const [reviewMorphed, setReviewMorphed] = useState(false);
  const reviewRowRef = useRef(null);
  const stageRef = useRef(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [trustScore, setTrustScore] = useState(INITIAL_TRUST_SCORE);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [analystMode, setAnalystMode] = useState(false);
  const [showSafetyGuide, setShowSafetyGuide] = useState(false);
  const [showChecker, setShowChecker] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showTutorial, setShowTutorial] = useState(() => !hasSeenTutorial());
  const [showHint, setShowHint] = useState(false);

  const [flaggedParts, setFlaggedParts] = useState([]);
  const [senderFlagged, setSenderFlagged] = useState(false);

  const [feedback, setFeedback] = useState(null);
  const [reviewItem, setReviewItem] = useState(null);
  const [history, setHistory] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [shareStatus, setShareStatus] = useState(null); // null | 'copied' | 'failed'

  const activeScenario = sessionDeck[currentIndex];
  const isPlaying = view === 'play';

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    try {
      localStorage.setItem(TUTORIAL_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    saveSrs(srs);
  }, [srs]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Warm the screens that open from a tap, once the app is idle, so they open
  // instantly. Skipped in low-data mode, where the player chose to save data.
  useEffect(() => {
    if (readLowData()) return undefined;
    const run = () => {
      loadScenarios().catch(() => {});
      loaders.forEach((load) => load().catch(() => {}));
    };
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(run, { timeout: 4000 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(run, 2500);
    return () => clearTimeout(id);
  }, []);

  const clock = useClock(
    isPlaying &&
      !(feedback || isFinished || showSafetyGuide || showTutorial || showChecker || showHelp || showLeave)
  );

  const handleTogglePart = (partId) => {
    setFlaggedParts((prev) =>
      prev.includes(partId) ? prev.filter((id) => id !== partId) : [...prev, partId]
    );
  };

  const handleToggleSender = () => {
    setSenderFlagged((prev) => !prev);
  };

  const handleClearFlags = () => {
    setFlaggedParts([]);
    setSenderFlagged(false);
  };

  const handleVerdict = (userSaidScam) => {
    if (!activeScenario || feedback) return;

    const { isCorrect, scoreDelta, spottedCount, totalRedFlags, falseFlagCount } =
      computeScoreDelta({
        scenario: activeScenario,
        userSaidScam,
        flaggedParts,
        senderFlagged,
        deckLength: sessionDeck.length,
      });

    setSrs((prev) => recordSrsResult(prev, activeScenario.id, isCorrect));
    analytics.track(isCorrect ? 'answer-correct' : 'answer-missed', activeScenario.id);

    const updatedTrust = clampScore(trustScore + scoreDelta);
    setTrustScore(updatedTrust);
    const secondsOnCase = clock.get();
    setTotalSeconds((prev) => prev + secondsOnCase);

    const nextSeen = new Set(seenIds);
    nextSeen.add(activeScenario.id);
    setSeenIds(nextSeen);

    const isLast = currentIndex + 1 >= sessionDeck.length;
    const updatedStats = {
      bestScore: isLast
        ? Math.max(savedStats.bestScore, updatedTrust)
        : savedStats.bestScore,
      roundsCompleted: isLast
        ? savedStats.roundsCompleted + 1
        : savedStats.roundsCompleted,
      seenIds:
        nextSeen.size >= ARCHIVE_SIZE ? [] : Array.from(nextSeen),
    };
    setSavedStats(updatedStats);
    saveStats(updatedStats);

    setHistory((prev) => [
      ...prev,
      {
        scenarioId: activeScenario.id,
        scenario: activeScenario,
        platform: activeScenario.platform,
        deviceType: activeScenario.deviceType,
        category: activeScenario.category,
        isScam: activeScenario.isScam,
        userSaidScam,
        isCorrect,
        flaggedParts: [...flaggedParts],
        senderFlagged,
        spottedCount,
        totalRedFlags,
        falseFlagCount,
        timeSpent: secondsOnCase,
      },
    ]);

    setFeedback({
      userSaidScam,
      isCorrect,
      scoreDelta,
    });
  };

  const handleNextScenario = () => {
    setFeedback(null);
    setFlaggedParts([]);
    setSenderFlagged(false);
    clock.reset();
    setShowHint(false);

    if (currentIndex + 1 < sessionDeck.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const correct = history.filter((h) => h.isCorrect).length;
      if (activeLesson) {
        const res = recordLesson(progress, activeLesson.id, correct, sessionDeck.length);
        setProgress(res.progress);
        setRoundOutcome({
          stars: res.stars,
          xpGained: res.xpGained,
          correct,
          total: sessionDeck.length,
        });
      } else {
        const res = recordPractice(progress, correct);
        setProgress(res.progress);
        setRoundOutcome({ xpGained: res.xpGained, correct, total: sessionDeck.length });
      }
      setIsFinished(true);
      analytics.track('round-complete', activeLesson ? 'lesson' : practiceMode);
    }
  };

  const beginRound = (scenariosData, {
    mode = practiceMode,
    count = null,
    isChallenge = false,
  } = {}) => {
    const previousFirstId = sessionDeck[0]?.id || null;
    const nextSeen = seenIds.size >= ARCHIVE_SIZE ? new Set() : seenIds;
    if (seenIds.size >= ARCHIVE_SIZE) {
      setSeenIds(new Set());
    }

    const nextSrs = startSrsRound(srs);
    setSrs(nextSrs);
    const isReview = mode === REVIEW_MODE.id;
    const reviewIds = new Set(getReviewIds(nextSrs));
    const nextDeck = buildSessionDeck(scenariosData, {
      mode: isReview ? 'all' : mode,
      count: count ?? (mode === 'all' ? DEFAULT_ROUND_SIZE : FOCUS_ROUND_SIZE),
      previousFirstId,
      seenIds: nextSeen,
      dueIds: new Set(getDueIds(nextSrs, nextSrs.round)),
      onlyIds: isReview ? reviewIds : null,
    });

    analytics.track('round-start', mode);
    setPracticeMode(mode);
    setActiveLesson(null);
    setChallengeRound(isChallenge);
    setView('play');
    setSessionDeck(nextDeck);
    setRevisitIds(new Set(nextDeck.filter((s) => reviewIds.has(s.id)).map((s) => s.id)));
    setCurrentIndex(0);
    setTrustScore(INITIAL_TRUST_SCORE);
    clock.reset();
    setTotalSeconds(0);
    setFlaggedParts([]);
    setSenderFlagged(false);
    setShowHint(false);
    setFeedback(null);
    setReviewItem(null);
    setHistory([]);
    setIsFinished(false);
    setRoundOutcome(null);
    setShareStatus(null);
  };

  // Runs `run` once the case text is available (straight away after the first load).
  const withScenarios = (run) => {
    if (scenariosCache) {
      run(scenariosCache);
      return;
    }
    setLoadFailed(false);
    loadScenarios().then(run, () => {
      scenariosPromise = null;
      setLoadFailed(true);
    });
  };

  const startNewRound = (options) => withScenarios((data) => beginRound(data, options));

  const startLesson = (lesson) => withScenarios((data) => beginLesson(data, lesson));

  const beginLesson = (scenariosData, lesson) => {
    const nextSrs = startSrsRound(srs);
    setSrs(nextSrs);
    const reviewIds = new Set(getReviewIds(nextSrs));
    const deck = shuffleArray(
      lesson.scenarioIds
        .map((id) => scenariosData.find((s) => s.id === id))
        .filter(Boolean)
    );
    analytics.track('round-start', 'lesson');
    setPracticeMode('lesson');
    setActiveLesson(lesson);
    setChallengeRound(false);
    setView('play');
    setSessionDeck(deck);
    setRevisitIds(new Set(deck.filter((s) => reviewIds.has(s.id)).map((s) => s.id)));
    setCurrentIndex(0);
    setTrustScore(INITIAL_TRUST_SCORE);
    clock.reset();
    setTotalSeconds(0);
    setFlaggedParts([]);
    setSenderFlagged(false);
    setShowHint(false);
    setFeedback(null);
    setReviewItem(null);
    setHistory([]);
    setIsFinished(false);
    setRoundOutcome(null);
    setShareStatus(null);
  };

  const goHome = (target = 'learn') => {
    setShowLeave(false);
    if (challengeRound && isFinished) setChallenge(null); // the challenge has been played
    setChallengeRound(false);
    setActiveLesson(null);
    setFeedback(null);
    setReviewItem(null);
    setHistory([]);
    setIsFinished(false);
    setRoundOutcome(null);
    setSessionDeck([]);
    setView(target);
    window.scrollTo(0, 0);
  };


  const handleShuffle = () =>
    startNewRound({ mode: practiceMode, count: sessionDeck.length });

  // Lesson results: the lesson after this one in the same unit, if it is open.
  const unitOfLesson = activeLesson
    ? COURSE.find((u) => u.id === activeLesson.unitId)
    : null;
  const lessonIdx = unitOfLesson
    ? unitOfLesson.lessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const followingLesson =
    unitOfLesson && lessonIdx >= 0 ? unitOfLesson.lessons[lessonIdx + 1] || null : null;
  const followingOpen =
    followingLesson && isLessonUnlocked(COURSE, progress, followingLesson.id);

  const today = dayKey();
  const streak = getStreak(progress.days, today);
  const totals = getTotals(COURSE, progress);
  const nextLesson = getNextLesson(COURSE, progress);

  const activeModeObj =
    practiceMode === REVIEW_MODE.id
      ? REVIEW_MODE
      : PRACTICE_MODES.find((m) => m.id === practiceMode) || PRACTICE_MODES[0];
  const reviewCount = getReviewIds(srs).length;

  const completedIds = history.map((h) => h.scenarioId);
  const flaggedTotal = flaggedParts.length + (senderFlagged ? 1 : 0);

  const correctCount = history.filter((h) => h.isCorrect).length;
  const rankLabel = getRankLabel(trustScore);
  const rankId = getRankId(trustScore);
  const openChecker = () => {
    analytics.track('tool-opened', 'checker');
    setShowHelp(false);
    setShowChecker(true);
  };
  const openHelp = () => {
    analytics.track('tool-opened', 'help');
    setShowChecker(false);
    setShowHelp(true);
  };

  // Shares a score as a challenge link: native share sheet (WhatsApp, SMS, ...)
  // where there is one, otherwise the clipboard.
  const handleShareScore = async (correct, total) => {
    const url = buildChallengeUrl(shareOrigin(window.location), correct, total);
    const text = challengeMessage(correct, total, url);

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'ScamBuster NG', text });
        analytics.track('share', 'native');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // The player closed the share sheet
        // Otherwise fall through to the clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      analytics.track('share', 'copy');
      setShareStatus('copied');
    } catch {
      // Clipboard can be blocked, e.g. inside some in-app browsers.
      setShareStatus('failed');
    }
    setTimeout(() => setShareStatus(null), 2500);
  };

  const takeChallenge = () => {
    startNewRound({ mode: 'all', count: challenge.total, isChallenge: true });
  };

  // Opening a case from the results list grows the row into the answer sheet.
  const openReview = (item, rowEl) => {
    reviewRowRef.current = rowEl || null;
    const did = morph(() => setReviewItem(item), rowEl, { flush: flushSync });
    setReviewMorphed(did);
  };
  const closeReview = () => {
    const row = reviewRowRef.current;
    morph(() => setReviewItem(null), row, { flush: flushSync, closing: reviewMorphed });
  };

  const modalOpen = showSafetyGuide || showTutorial || showChecker || showHelp;
  const staged = Boolean(feedback || reviewItem || showLeave || modalOpen);
  useEffect(() => {
    const el = stageRef.current;
    if (el && staged) {
      el.style.transformOrigin = `50% ${window.scrollY + window.innerHeight / 2}px`;
    }
  }, [staged]);

  const tabProps = {
    active: view === 'you' ? 'you' : 'learn',
    onLearn: () => goHome('learn'),
    onCheck: openChecker,
    onHelp: openHelp,
    onYou: () => goHome('you'),
  };
  const roundLabel = activeLesson
    ? `${unitOfLesson?.title ?? ''} · ${activeLesson.title}`
    : activeModeObj.label;
  return (
    <>
    <div
      ref={stageRef}
      data-staged={staged ? 'true' : 'false'}
      className="app-stage studio-canvas flex min-h-svh flex-col overflow-x-hidden text-ink"
    >
      {isPlaying ? (
        <RoundBar
          label={roundLabel}
          currentIndex={currentIndex}
          total={sessionDeck.length}
          completedCount={isFinished ? sessionDeck.length : history.length}
          onLeave={() => (isFinished ? goHome('learn') : setShowLeave(true))}
        />
      ) : (
        <HomeHeader streak={streak.count} xp={progress.xp} tabs={tabProps} />
      )}

      <OfflineBanner />

      <main
        className={`mx-auto w-full max-w-7xl flex-1 px-3.5 py-4 sm:px-6 sm:py-6 ${
          isPlaying ? (isFinished ? 'pb-10' : 'pb-36 lg:pb-9') : 'pb-28 lg:pb-10'
        }`}
      >
        {view === 'learn' && (
          <div key="learn" className="animate-view-in">
          {loadFailed && (
            <p role="alert" className="mx-auto mb-4 max-w-3xl rounded-xl border border-alert/30 bg-blush p-3 text-sm text-ink">
              {t('learn.loadFailed')}
            </p>
          )}
          <LearnScreen
            course={COURSE}
            progress={progress}
            streak={streak}
            nextLesson={nextLesson}
            reviewCount={reviewCount}
            archiveSize={ARCHIVE_SIZE}
            onStartLesson={startLesson}
            onStartPractice={startNewRound}
            challenge={challenge}
            onTakeChallenge={takeChallenge}
            onDismissChallenge={() => setChallenge(null)}
          />
          </div>
        )}

        {view === 'you' && (
          <div key="you" className="animate-view-in">
          <YouScreen
            totals={totals}
            xp={progress.xp}
            streak={streak}
            bestScore={savedStats.bestScore}
            roundsCompleted={savedStats.roundsCompleted}
            analystMode={analystMode}
            onToggleAnalystMode={() => setAnalystMode((prev) => !prev)}
            onOpenSafetyGuide={() => setShowSafetyGuide(true)}
            onOpenTutorial={() => setShowTutorial(true)}
          />
          </div>
        )}

        {isPlaying && isFinished && roundOutcome && activeLesson && (
          <LessonResults
            unitTitle={unitOfLesson?.title ?? ''}
            lessonTitle={activeLesson.title}
            outcome={roundOutcome}
            history={history}
            hasNext={Boolean(followingOpen)}
            onNext={() => startLesson(followingLesson)}
            onRetry={() => startLesson(activeLesson)}
            onHome={() => goHome('learn')}
            onReview={openReview}
            onShare={() => handleShareScore(roundOutcome.correct, roundOutcome.total)}
            shareStatus={shareStatus}
          />
        )}

        {isPlaying && isFinished && roundOutcome && !activeLesson && (
          <Suspense
            fallback={
              <div className="skeleton-delay mx-auto max-w-2xl">
                <div className="skeleton-bar h-80 rounded-2xl" />
              </div>
            }
          >
            <ResultsScreen
              modeLabel={activeModeObj.label}
              practiceMode={practiceMode}
              deckLength={sessionDeck.length}
              bestScore={savedStats.bestScore}
              rankId={rankId}
              archiveSize={ARCHIVE_SIZE}
              revisitCount={reviewCount}
              trustScore={trustScore}
              correctCount={correctCount}
              xpGained={roundOutcome.xpGained}
              totalSeconds={totalSeconds}
              history={history}
              shareStatus={shareStatus}
              onReview={openReview}
              onStartRound={startNewRound}
              onShare={() => handleShareScore(correctCount, sessionDeck.length)}
              challenge={challengeRound ? challenge : null}
              onOpenSafetyGuide={() => setShowSafetyGuide(true)}
              onHome={() => goHome('learn')}
            />
          </Suspense>
        )}

        {isPlaying && !isFinished && activeScenario && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Simulator stage */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              {showHint && activeScenario.quickHint && (
                <div className="animate-slide-up mb-4 flex items-start gap-2 rounded-2xl border-2 border-line bg-brand-100 p-3.5 text-xs leading-relaxed text-ink shadow-soft-3 lg:hidden">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                  <span>{activeScenario.quickHint}</span>
                </div>
              )}
              <DeviceFrame
                scenario={activeScenario}
                flaggedParts={flaggedParts}
                onTogglePart={handleTogglePart}
                senderFlagged={senderFlagged}
                onToggleSender={handleToggleSender}
                isRevisit={revisitIds.has(activeScenario.id)}
              />
            </div>

            {/* Decision sidebar (desktop) */}
            <aside className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
              <div className="hidden lg:block">
                <DecisionPanel
                  currentIndex={currentIndex}
                  deckLength={sessionDeck.length}
                  flaggedTotal={flaggedTotal}
                  showHint={showHint}
                  quickHint={activeScenario.quickHint}
                  onShowHint={() => setShowHint(true)}
                  onClearFlags={handleClearFlags}
                  onShuffle={activeLesson ? undefined : handleShuffle}
                  onVerdict={handleVerdict}
                />
              </div>

              {analystMode && (
                <div className="animate-slide-up">
                  <LazyAnalystPanel analystData={activeScenario.analystData} />
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      {/* Bottom tabs on the Learn and You screens (phones) */}
      {!isPlaying && !modalOpen && <TabBar {...tabProps} />}

      {/* Sticky mobile action bar during a case */}
      {isPlaying &&
        !isFinished &&
        !feedback &&
        !showLeave &&
        !modalOpen &&
        activeScenario && (
          <MobileActionBar
            flaggedTotal={flaggedTotal}
            showHint={showHint}
            quickHint={activeScenario.quickHint}
            onToggleHint={() => setShowHint((prev) => !prev)}
            onVerdict={handleVerdict}
          />
        )}

    </div>

      {feedback && activeScenario && (
        <FeedbackModal
          scenario={activeScenario}
          userSaidScam={feedback.userSaidScam}
          isCorrect={feedback.isCorrect}
          scoreDelta={feedback.scoreDelta}
          flaggedParts={flaggedParts}
          senderFlagged={senderFlagged}
          analystMode={analystMode}
          isLastScenario={currentIndex + 1 >= sessionDeck.length}
          onNext={handleNextScenario}
        />
      )}

      {reviewItem && (
        <FeedbackModal
          scenario={reviewItem.scenario}
          userSaidScam={reviewItem.userSaidScam}
          isCorrect={reviewItem.isCorrect}
          flaggedParts={reviewItem.flaggedParts}
          senderFlagged={reviewItem.senderFlagged}
          analystMode={analystMode}
          isReviewMode
          morphed={reviewMorphed}
          onNext={closeReview}
        />
      )}

      {showLeave && (
        <LeaveRoundDialog onStay={() => setShowLeave(false)} onLeave={() => goHome('learn')} />
      )}

      <Suspense fallback={<ModalSkeleton />}>
        {showSafetyGuide && <SafetyGuideModal onClose={() => setShowSafetyGuide(false)} />}
      </Suspense>

      {showTutorial && <WelcomeTutorialModal onClose={handleCloseTutorial} />}

      <Suspense fallback={<ModalSkeleton />}>
        {showChecker && (
          <MessageCheckerModal onClose={() => setShowChecker(false)} onOpenHelp={openHelp} />
        )}
        {showHelp && (
          <ScammedHelpModal onClose={() => setShowHelp(false)} onOpenChecker={openChecker} />
        )}
      </Suspense>
    </>
  );
}
