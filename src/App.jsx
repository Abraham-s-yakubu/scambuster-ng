import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import scenariosData from './data/scenarios.json';
import {
  PRACTICE_MODES,
  REVIEW_MODE,
  DEFAULT_ROUND_SIZE,
  FOCUS_ROUND_SIZE,
  buildSessionDeck,
} from './utils/deck';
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
import Navbar from './components/Navbar';
import DeviceFrame from './components/DeviceFrame';
import FeedbackModal from './components/FeedbackModal';
import WelcomeTutorialModal from './components/WelcomeTutorialModal';
import FocusBar from './components/FocusBar';
import DecisionPanel from './components/DecisionPanel';
import MobileActionBar from './components/MobileActionBar';
import ToolsBar from './components/ToolsBar';
import OfflineBanner from './components/OfflineBanner';
import AppFooter from './components/AppFooter';
import { analytics } from './utils/analytics';
import { useClock } from './hooks/useClock';

// Screens that are not needed on the first paint load on demand. The service
// worker saves these chunks when it installs, so they still open offline.
const AnalystPanel = lazy(() => import('./components/AnalystPanel'));
const SafetyGuideModal = lazy(() => import('./components/SafetyGuideModal'));
const ResultsScreen = lazy(() => import('./components/ResultsScreen'));
const MessageCheckerModal = lazy(() => import('./components/MessageCheckerModal'));
const ScammedHelpModal = lazy(() => import('./components/ScammedHelpModal'));

const STORAGE_KEY = 'scambuster_ng_stats_v1';
// Bumped to v2 when the message checker and scam-recovery guide were added, so
// returning players see the updated tutorial once.
const TUTORIAL_KEY = 'scambuster_ng_tutorial_seen_v2';
const SRS_KEY = 'scambuster_ng_srs_v1';
const APP_URL = 'https://scambuster-ng.vercel.app';
const VALID_IDS = new Set(scenariosData.map((s) => s.id));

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
  const [savedStats, setSavedStats] = useState(loadSavedStats);
  const [seenIds, setSeenIds] = useState(() => new Set(savedStats.seenIds));
  const [practiceMode, setPracticeMode] = useState('all');
  // Spaced repetition: starting the app starts a round, so the counter moves on.
  const [srs, setSrs] = useState(() => startSrsRound(loadSrs()));
  const [sessionDeck, setSessionDeck] = useState(() => {
    const initialSeen =
      savedStats.seenIds.length >= scenariosData.length
        ? new Set()
        : new Set(savedStats.seenIds);
    return buildSessionDeck(scenariosData, {
      mode: 'all',
      count: DEFAULT_ROUND_SIZE,
      seenIds: initialSeen,
      dueIds: new Set(getDueIds(srs, srs.round)),
    });
  });
  // Scenarios in the current deck that the player has missed before.
  const [revisitIds, setRevisitIds] = useState(
    () => new Set(sessionDeck.filter((s) => srs.items[s.id]).map((s) => s.id))
  );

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

  const clock = useClock(
    !(feedback || isFinished || showSafetyGuide || showTutorial || showChecker || showHelp)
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
        nextSeen.size >= scenariosData.length ? [] : Array.from(nextSeen),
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
      setIsFinished(true);
      analytics.track('round-complete', practiceMode);
    }
  };

  const startNewRound = ({
    mode = practiceMode,
    count = null,
  } = {}) => {
    const previousFirstId = sessionDeck[0]?.id || null;
    const nextSeen = seenIds.size >= scenariosData.length ? new Set() : seenIds;
    if (seenIds.size >= scenariosData.length) {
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
    setShareStatus(null);
  };

  const handleShuffle = () =>
    startNewRound({ mode: practiceMode, count: sessionDeck.length });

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

  const handleShareSummary = async () => {
    const summaryText = `ScamBuster NG Result: ${trustScore}/100 Trust Score (${correctCount}/${sessionDeck.length} scenarios right in ${totalSeconds}s) — Rank: ${rankLabel}. Stay alert against fake bank alerts, WhatsApp OTP hijacks & spoofed links!`;

    // Prefer the native share sheet (WhatsApp, SMS, ...) where available.
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'ScamBuster NG',
          text: summaryText,
          url: APP_URL,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return; // User closed the share sheet
        // Otherwise fall through to the clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(`${summaryText} ${APP_URL}`);
      setShareStatus('copied');
    } catch {
      // Clipboard can be blocked, e.g. inside some in-app browsers.
      setShareStatus('failed');
    }
    setTimeout(() => setShareStatus(null), 2500);
  };

  return (
    <div className="studio-canvas flex min-h-svh flex-col overflow-x-hidden text-ink">
      <Navbar
        trustScore={trustScore}
        clock={clock}
        currentIndex={currentIndex}
        totalScenarios={sessionDeck.length}
        analystMode={analystMode}
        onToggleAnalystMode={() => setAnalystMode((prev) => !prev)}
        onOpenSafetyGuide={() => setShowSafetyGuide(true)}
        onOpenTutorial={() => setShowTutorial(true)}
        completedIds={completedIds}
        scenarios={sessionDeck}
        isFinished={isFinished}
      />

      <OfflineBanner />
      <ToolsBar onOpenChecker={openChecker} onOpenHelp={openHelp} />

      <main
        className={`mx-auto w-full max-w-7xl flex-1 px-3.5 py-3 sm:px-6 sm:py-4 lg:py-7 ${
          isFinished ? 'pb-10' : 'pb-36 lg:pb-9'
        }`}
      >
        {!isFinished && (
          <FocusBar
            practiceMode={practiceMode}
            reviewCount={reviewCount}
            onSelectMode={(mode) => startNewRound({ mode })}
          />
        )}

        {isFinished ? (
          <Suspense fallback={null}>
          <ResultsScreen
            modeLabel={activeModeObj.label}
            practiceMode={practiceMode}
            deckLength={sessionDeck.length}
            bestScore={savedStats.bestScore}
            rankId={rankId}
            archiveSize={scenariosData.length}
            revisitCount={reviewCount}
            trustScore={trustScore}
            correctCount={correctCount}
            totalSeconds={totalSeconds}
            history={history}
            shareStatus={shareStatus}
            onReview={setReviewItem}
            onStartRound={startNewRound}
            onShare={handleShareSummary}
            onOpenSafetyGuide={() => setShowSafetyGuide(true)}
          />
          </Suspense>
        ) : (
          /* Active Workspace */
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Simulator Stage */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              {/* Mobile-only Hint Banner (above the phone so it is not pushed off-screen) */}
              {showHint && activeScenario.quickHint && (
                <div className="animate-slide-up mb-4 flex items-start gap-2 rounded-2xl border-2 border-line bg-brand-300 p-3.5 text-xs leading-relaxed text-ink shadow-soft-3 lg:hidden">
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

            {/* Decision sidebar (Desktop primary, Hint/Analyst on Mobile) */}
            <aside className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
              <div className="brutal-card hidden p-5 sm:p-6 lg:block">
                <DecisionPanel
                  currentIndex={currentIndex}
                  deckLength={sessionDeck.length}
                  flaggedTotal={flaggedTotal}
                  showHint={showHint}
                  quickHint={activeScenario.quickHint}
                  onShowHint={() => setShowHint(true)}
                  onClearFlags={handleClearFlags}
                  onShuffle={handleShuffle}
                  onVerdict={handleVerdict}
                />
              </div>

              {/* Analyst / Dev Inspector */}
              {analystMode && (
                <div className="animate-slide-up">
                  <Suspense fallback={null}>
                    <AnalystPanel analystData={activeScenario.analystData} />
                  </Suspense>
                </div>
              )}
            </aside>
          </div>
        )}
        <AppFooter />
      </main>

      {/* Sticky mobile action bar */}
      {!isFinished &&
        !feedback &&
        !showSafetyGuide &&
        !showTutorial &&
        !showChecker &&
        !showHelp &&
        activeScenario && (
          <MobileActionBar
            flaggedTotal={flaggedTotal}
            showHint={showHint}
            quickHint={activeScenario.quickHint}
            onToggleHint={() => setShowHint((prev) => !prev)}
            onClearFlags={handleClearFlags}
            onShuffle={handleShuffle}
            onVerdict={handleVerdict}
          />
        )}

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
          onNext={() => setReviewItem(null)}
        />
      )}

      <Suspense fallback={null}>
        {showSafetyGuide && <SafetyGuideModal onClose={() => setShowSafetyGuide(false)} />}
      </Suspense>

      {showTutorial && (
        <WelcomeTutorialModal onClose={handleCloseTutorial} />
      )}

      <Suspense fallback={null}>
        {showChecker && (
          <MessageCheckerModal onClose={() => setShowChecker(false)} onOpenHelp={openHelp} />
        )}
        {showHelp && (
          <ScammedHelpModal onClose={() => setShowHelp(false)} onOpenChecker={openChecker} />
        )}
      </Suspense>
    </div>
  );
}
