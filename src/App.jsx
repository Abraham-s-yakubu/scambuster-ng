import React, { useEffect, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Flag,
  RotateCcw,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Link2,
  UserCheck,
  Share2,
  Check,
  BookOpen,
  Eraser,
  Shuffle,
  Layers,
  Lightbulb,
  ChevronRight,
  Trophy,
  MessageCircle,
  Smartphone,
  Mail,
  Sparkles,
} from 'lucide-react';
import scenariosData from './data/scenarios.json';
import { PRACTICE_MODES, buildSessionDeck } from './utils/deck';
import Navbar from './components/Navbar';
import DeviceFrame from './components/DeviceFrame';
import FeedbackModal from './components/FeedbackModal';
import AnalystPanel from './components/AnalystPanel';
import SafetyGuideModal from './components/SafetyGuideModal';
import WelcomeTutorialModal from './components/WelcomeTutorialModal';

const INITIAL_TRUST_SCORE = 50;
const DEFAULT_ROUND_SIZE = 6;
const STORAGE_KEY = 'scambuster_ng_stats_v1';
const TUTORIAL_KEY = 'scambuster_ng_tutorial_seen_v1';
const APP_URL = 'https://scambuster-ng.vercel.app';
const VALID_IDS = new Set(scenariosData.map((s) => s.id));

function hasSeenTutorial() {
  try {
    return localStorage.getItem(TUTORIAL_KEY) === '1';
  } catch {
    return false;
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
  const [sessionDeck, setSessionDeck] = useState(() => {
    const initialSeen =
      savedStats.seenIds.length >= scenariosData.length
        ? new Set()
        : new Set(savedStats.seenIds);
    return buildSessionDeck(scenariosData, {
      mode: 'all',
      count: DEFAULT_ROUND_SIZE,
      seenIds: initialSeen,
    });
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [trustScore, setTrustScore] = useState(INITIAL_TRUST_SCORE);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [analystMode, setAnalystMode] = useState(false);
  const [showSafetyGuide, setShowSafetyGuide] = useState(false);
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
    if (feedback || isFinished || showSafetyGuide || showTutorial) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [feedback, isFinished, showSafetyGuide, showTutorial]);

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

    const isCorrect = userSaidScam === activeScenario.isScam;

    const actualRedFlags = activeScenario.messageParts.filter((p) => p.isRedFlag);
    const spottedCount =
      actualRedFlags.filter((p) => flaggedParts.includes(p.id)).length +
      (activeScenario.senderIsRedFlag && senderFlagged ? 1 : 0);
    const totalRedFlags =
      actualRedFlags.length + (activeScenario.senderIsRedFlag ? 1 : 0);

    // Clues the player flagged that are not actually suspicious. They cancel
    // out correct clues so flagging everything no longer earns the bonus.
    const redFlagIds = new Set(actualRedFlags.map((p) => p.id));
    const falseFlagCount =
      flaggedParts.filter((id) => !redFlagIds.has(id)).length +
      (senderFlagged && !activeScenario.senderIsRedFlag ? 1 : 0);
    const netSpotted = Math.max(0, spottedCount - falseFlagCount);

    const baseReward = Math.ceil(42 / sessionDeck.length);
    const maxBonus = sessionDeck.length <= 6 ? 2 : 1;
    const wrongPenalty = sessionDeck.length <= 6 ? -15 : -10;

    let scoreDelta = 0;
    if (isCorrect) {
      const flagBonus =
        activeScenario.isScam && totalRedFlags > 0 && netSpotted > 0
          ? Math.min(maxBonus, Math.ceil((netSpotted / totalRedFlags) * maxBonus))
          : 0;
      scoreDelta = baseReward + flagBonus;
    } else {
      scoreDelta = wrongPenalty;
    }

    const updatedTrust = Math.max(0, Math.min(100, trustScore + scoreDelta));
    setTrustScore(updatedTrust);
    setTotalSeconds((prev) => prev + elapsedSeconds);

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
        timeSpent: elapsedSeconds,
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
    setElapsedSeconds(0);
    setShowHint(false);

    if (currentIndex + 1 < sessionDeck.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setIsFinished(true);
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

    setPracticeMode(mode);
    setSessionDeck(
      buildSessionDeck(scenariosData, {
        mode,
        count: count ?? (mode === 'all' ? DEFAULT_ROUND_SIZE : null),
        previousFirstId,
        seenIds: nextSeen,
      })
    );
    setCurrentIndex(0);
    setTrustScore(INITIAL_TRUST_SCORE);
    setElapsedSeconds(0);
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

  const activeModeObj =
    PRACTICE_MODES.find((m) => m.id === practiceMode) || PRACTICE_MODES[0];

  const completedIds = history.map((h) => h.scenarioId);
  const flaggedTotal = flaggedParts.length + (senderFlagged ? 1 : 0);

  const correctCount = history.filter((h) => h.isCorrect).length;
  const rankLabel =
    trustScore >= 88
      ? 'Scam-Proof Champion'
      : trustScore >= 68
      ? 'Sharp Digital Citizen'
      : 'Good Practice — Keep Going!';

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
    <div className="studio-canvas flex min-h-screen flex-col overflow-x-hidden text-[#111111]">
      <Navbar
        trustScore={trustScore}
        elapsedSeconds={elapsedSeconds}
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

      <main
        className={`mx-auto w-full max-w-7xl flex-1 px-3.5 py-4 sm:px-6 lg:py-7 ${
          isFinished ? 'pb-10' : 'pb-36 lg:pb-9'
        }`}
      >
        {/* Brutalist Category Practice Bar */}
        <div className="mb-4 flex items-center gap-2.5 border-2 border-[#111111] bg-white px-3 py-2 shadow-[3px_3px_0px_#111111] sm:mb-6 sm:px-4 sm:py-2.5">
          <span className="hidden shrink-0 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600 sm:inline">
            Focus:
          </span>
          <div className="no-scrollbar flex flex-1 snap-x items-center gap-2 overflow-x-auto md:flex-wrap">
            {PRACTICE_MODES.map((mode) => {
              const active = practiceMode === mode.id;
              const modeCount =
                mode.id === 'all'
                  ? DEFAULT_ROUND_SIZE
                  : scenariosData.filter(mode.filter).length;
              const ModeIcon =
                mode.id === 'whatsapp'
                  ? MessageCircle
                  : mode.id === 'sms_voice'
                  ? Smartphone
                  : mode.id === 'email_portal'
                  ? Mail
                  : Sparkles;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => startNewRound({ mode: mode.id })}
                  className={`inline-flex shrink-0 snap-start items-center gap-1.5 border-2 border-[#111111] px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all active:translate-x-[1px] active:translate-y-[1px] ${
                    active
                      ? 'bg-[#CCFF00] text-[#111111] shadow-[2px_2px_0px_#111111]'
                      : 'bg-[#F4F1EA] text-[#111111] hover:bg-white'
                  }`}
                >
                  <ModeIcon className="h-3.5 w-3.5" />
                  <span>#{mode.label}</span>
                  <span
                    className={`border border-[#111111] px-1 text-[10px] ${
                      active ? 'bg-white text-[#111111]' : 'bg-white text-[#111111]'
                    }`}
                  >
                    {modeCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {isFinished ? (
          /* Brutalist Final Summary Screen */
          <div className="animate-stage-in brutal-card mx-auto max-w-2xl p-5 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center border-2 border-[#111111] bg-[#CCFF00] text-[#111111] shadow-[3px_3px_0px_#111111]">
                <Award className="h-7 w-7" />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="border-2 border-[#111111] bg-[#CCFF00] px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-[#111111]">
                  {activeModeObj.label} · {sessionDeck.length} CASES
                </span>
                {savedStats.bestScore > 0 && (
                  <span className="inline-flex items-center gap-1 border-2 border-[#111111] bg-white px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-[#111111]">
                    <Trophy className="h-3 w-3" />
                    BEST: {savedStats.bestScore}/100
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#111111] sm:text-3xl">
                {rankLabel}
              </h2>
              <p className="mt-2 max-w-md text-sm text-neutral-600">
                Click any case below to inspect why it was safe or a scam, or start a
                fresh mix from our {scenariosData.length}-case archive.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="border-2 border-[#111111] bg-[#CCFF00] p-4 text-center shadow-[3px_3px_0px_#111111]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Trust Score
                </div>
                <div className="mt-1 font-serif text-3xl font-bold text-[#111111]">
                  {trustScore}
                  <span className="font-mono text-sm font-bold opacity-70">/100</span>
                </div>
              </div>
              <div className="border-2 border-[#111111] bg-white p-4 text-center shadow-[3px_3px_0px_#111111]">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                  Correct Calls
                </div>
                <div className="mt-1 font-serif text-3xl font-bold text-[#111111]">
                  {correctCount}/{sessionDeck.length}
                </div>
              </div>
              <div className="border-2 border-[#111111] bg-[#F4F1EA] p-4 text-center shadow-[3px_3px_0px_#111111]">
                <div className="flex items-center justify-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                  <Clock className="h-3.5 w-3.5" /> Total Time
                </div>
                <div className="mt-1 font-mono text-3xl font-bold text-[#111111]">
                  {totalSeconds}s
                </div>
              </div>
            </div>

            <div className="mt-7 space-y-2.5">
              <div className="flex items-center justify-between border-b-2 border-[#111111] pb-2">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Case-by-Case Archive
                </h3>
                <span className="font-mono text-[10px] uppercase text-neutral-500">
                  Tap row to review
                </span>
              </div>
              {history.map((item, idx) => (
                <button
                  key={item.scenarioId}
                  type="button"
                  onClick={() => setReviewItem(item)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 border-2 border-[#111111] bg-white px-4 py-3 text-left text-sm shadow-[2px_2px_0px_#111111] transition hover:bg-[#F4F1EA]"
                >
                  <div className="flex items-center gap-3">
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#111111]" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-[#FF3B30]" />
                    )}
                    <div>
                      <p className="font-serif text-base font-bold text-[#111111]">
                        {idx + 1}. {item.category || item.platform}
                      </p>
                      <p className="font-mono text-[11px] text-neutral-600">
                        {item.platform} · {item.isScam ? 'SCAM' : 'LEGIT'} ·{' '}
                        {item.totalRedFlags > 0
                          ? `FLAGGED ${item.spottedCount}/${item.totalRedFlags}`
                          : 'NO RED FLAGS'}
                        {item.falseFlagCount > 0
                          ? ` · ${item.falseFlagCount} WRONG FLAG${item.falseFlagCount === 1 ? '' : 'S'}`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`border border-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                        item.isCorrect
                          ? 'bg-[#CCFF00] text-[#111111]'
                          : 'bg-[#FF3B30] text-white'
                      }`}
                    >
                      {item.isCorrect ? 'Passed' : 'Missed'} · {item.timeSpent}s
                    </span>
                    <ChevronRight className="h-4 w-4 text-[#111111]" />
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => startNewRound({ mode: practiceMode })}
                className="brutal-btn inline-flex items-center gap-2 bg-[#CCFF00] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
              >
                <Shuffle className="h-4 w-4" />
                {practiceMode === 'all'
                  ? `New Random Mix (${DEFAULT_ROUND_SIZE})`
                  : `Replay ${activeModeObj.label}`}
              </button>

              {practiceMode !== 'all' ? (
                <button
                  type="button"
                  onClick={() => startNewRound({ mode: 'all' })}
                  className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#111111]"
                >
                  <Sparkles className="h-4 w-4" />
                  Random Mix ({DEFAULT_ROUND_SIZE})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    startNewRound({ mode: 'all', count: scenariosData.length })
                  }
                  className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#111111]"
                >
                  <Layers className="h-4 w-4" />
                  Full Deck ({scenariosData.length})
                </button>
              )}

              <button
                type="button"
                onClick={handleShareSummary}
                className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#111111]"
              >
                {shareStatus === 'copied' ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied!</span>
                  </>
                ) : shareStatus === 'failed' ? (
                  <>
                    <XCircle className="h-4 w-4" />
                    <span>Copy failed</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span>Share Score</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowSafetyGuide(true)}
                className="brutal-btn inline-flex items-center gap-2 bg-[#111111] px-4 py-2.5 font-mono text-xs font-bold uppercase text-[#CCFF00]"
              >
                <BookOpen className="h-4 w-4" />
                <span>Safety Guide</span>
              </button>
            </div>
          </div>
        ) : (
          /* Active Workspace */
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Simulator Stage */}
            <div className="min-w-0 lg:col-span-7 xl:col-span-8">
              {/* Mobile-only Hint Banner (above the phone so it is not pushed off-screen) */}
              {showHint && activeScenario.quickHint && (
                <div className="animate-slide-up mb-4 flex items-start gap-2 border-2 border-[#111111] bg-[#CCFF00] p-3.5 text-xs leading-relaxed text-[#111111] shadow-[3px_3px_0px_#111111] lg:hidden">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                  <span>{activeScenario.quickHint}</span>
                </div>
              )}
              <DeviceFrame
                scenario={activeScenario}
                flaggedParts={flaggedParts}
                onTogglePart={handleTogglePart}
                senderFlagged={senderFlagged}
                onToggleSender={handleToggleSender}
              />
            </div>

            {/* Brutalist Decision Sidebar (Desktop primary, Hint/Analyst on Mobile) */}
            <aside className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
              <div className="brutal-card hidden p-5 sm:p-6 lg:block">
                <div className="flex items-center justify-between gap-2 border-b-2 border-[#111111] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                      CASE {currentIndex + 1}/{sessionDeck.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        startNewRound({
                          mode: practiceMode,
                          count: sessionDeck.length,
                        })
                      }
                      className="inline-flex items-center gap-1 border border-[#111111] bg-[#F4F1EA] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111] transition hover:bg-[#CCFF00]"
                      title="Shuffle a new set of messages"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      Shuffle
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 border border-[#111111] px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
                        flaggedTotal > 0
                          ? 'bg-[#FFE4E6] text-[#111111]'
                          : 'bg-[#F4F1EA] text-[#111111]'
                      }`}
                    >
                      <Flag className="h-3 w-3 text-[#FF3B30]" />
                      {flaggedTotal} {flaggedTotal === 1 ? 'CLUE' : 'CLUES'}
                    </span>
                    {flaggedTotal > 0 && (
                      <button
                        type="button"
                        onClick={handleClearFlags}
                        className="border border-[#111111] bg-white p-1 text-[#111111] hover:bg-[#F4F1EA]"
                        title="Clear marked clues"
                        aria-label="Clear marked clues"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#111111]">
                  Would you <em className="italic">trust</em> this message?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-700">
                  Tap any suspicious phrase, sender, or address bar inside the screen
                  to flag clues for bonus Trust points. Wrong flags cancel out
                  correct ones.
                </p>

                {/* Optional Hint Toggle */}
                {activeScenario.quickHint && (
                  <div className="mt-3">
                    {!showHint ? (
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="inline-flex items-center gap-1.5 border border-[#111111] bg-[#F4F1EA] px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#111111] transition hover:bg-[#CCFF00]"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Need a hint?</span>
                      </button>
                    ) : (
                      <div className="animate-slide-up flex items-start gap-2 border-2 border-[#111111] bg-[#CCFF00] p-3 text-xs leading-relaxed text-[#111111]">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{activeScenario.quickHint}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Primary Decision Buttons */}
                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => handleVerdict(true)}
                    className="brutal-btn flex w-full items-center justify-center gap-2 bg-[#FF3B30] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    <span>Report as Scam</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVerdict(false)}
                    className="brutal-btn flex w-full items-center justify-center gap-2 bg-[#CCFF00] px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Looks Safe to Me</span>
                  </button>
                </div>

                {/* Dashed Editorial Quick Checks */}
                <div className="mt-5 border-2 border-dashed border-[#111111]/40 bg-[#F4F1EA] p-3.5">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                    Quick Checks
                  </p>
                  <ul className="mt-2 space-y-2 text-xs text-[#111111]">
                    <li className="flex items-center gap-2">
                      <UserCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Verify sender matches the real bank or agency.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Link2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Hover or tap links to check exact domain spelling.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Eye className="h-3.5 w-3.5 shrink-0" />
                      <span>Watch for fake alerts, OTP traps, or upfront fees.</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Analyst / Dev Inspector */}
              {analystMode && (
                <div className="animate-slide-up">
                  <AnalystPanel analystData={activeScenario.analystData} />
                </div>
              )}
            </aside>
          </div>
        )}
      </main>

      {/* Brutalist Sticky Mobile Thumb-Zone Action Bar */}
      {!isFinished &&
        !feedback &&
        !showSafetyGuide &&
        !showTutorial &&
        activeScenario && (
          <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-[#111111] bg-white px-3.5 pt-2.5 lg:hidden">
            <div className="mx-auto max-w-lg">
              {/* Micro utility row */}
              <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[10.5px] font-bold uppercase">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 border border-[#111111] px-2 py-0.5 ${
                      flaggedTotal > 0 ? 'bg-[#FFE4E6]' : 'bg-[#F4F1EA]'
                    }`}
                  >
                    <Flag className="h-3 w-3 text-[#FF3B30]" />
                    {flaggedTotal} {flaggedTotal === 1 ? 'CLUE' : 'CLUES'}
                  </span>
                  {flaggedTotal > 0 && (
                    <button
                      type="button"
                      onClick={handleClearFlags}
                      className="border border-[#111111] bg-white p-1 text-[#111111]"
                      aria-label="Clear marked clues"
                    >
                      <Eraser className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {activeScenario.quickHint && (
                    <button
                      type="button"
                      onClick={() => setShowHint((prev) => !prev)}
                      className={`inline-flex items-center gap-1 border border-[#111111] px-2 py-0.5 ${
                        showHint ? 'bg-[#CCFF00]' : 'bg-[#F4F1EA]'
                      }`}
                    >
                      <Lightbulb className="h-3 w-3" />
                      <span>{showHint ? 'Hide' : 'Hint'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      startNewRound({
                        mode: practiceMode,
                        count: sessionDeck.length,
                      })
                    }
                    className="inline-flex items-center gap-1 border border-[#111111] bg-[#F4F1EA] px-2 py-0.5"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Shuffle</span>
                  </button>
                </div>
              </div>

              {/* Side-by-side Brutalist Thumb Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleVerdict(true)}
                  className="brutal-btn flex min-h-[46px] items-center justify-center gap-1.5 bg-[#FF3B30] px-3 py-2.5 font-mono text-xs font-bold uppercase text-white"
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>Report Scam</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleVerdict(false)}
                  className="brutal-btn flex min-h-[46px] items-center justify-center gap-1.5 bg-[#CCFF00] px-3 py-2.5 font-mono text-xs font-bold uppercase text-[#111111]"
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Looks Safe</span>
                </button>
              </div>
            </div>
          </div>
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

      {showSafetyGuide && (
        <SafetyGuideModal onClose={() => setShowSafetyGuide(false)} />
      )}

      {showTutorial && (
        <WelcomeTutorialModal onClose={handleCloseTutorial} />
      )}
    </div>
  );
}
