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
      seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
    };
  } catch {
    return { bestScore: 0, roundsCompleted: 0, seenIds: [] };
  }
}

function saveStats(stats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or private-mode errors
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
  const [copiedSummary, setCopiedSummary] = useState(false);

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

    const baseReward = Math.ceil(42 / sessionDeck.length);
    const maxBonus = sessionDeck.length <= 6 ? 2 : 1;
    const wrongPenalty = sessionDeck.length <= 6 ? -15 : -10;

    let scoreDelta = 0;
    if (isCorrect) {
      const flagBonus =
        activeScenario.isScam && totalRedFlags > 0 && spottedCount > 0
          ? Math.min(maxBonus, Math.ceil((spottedCount / totalRedFlags) * maxBonus))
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
    setCopiedSummary(false);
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

  const handleCopySummary = async () => {
    const summaryText = `ScamBuster NG Result: ${trustScore}/100 Trust Score (${correctCount}/${sessionDeck.length} scenarios right in ${totalSeconds}s) — Rank: ${rankLabel}. Stay alert against fake bank alerts, WhatsApp OTP hijacks & spoofed links!`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div className="studio-canvas flex min-h-screen flex-col overflow-x-hidden text-slate-900">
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
        {/* Category Practice Mode Bar (Horizontal snap scroll on mobile) */}
        <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 px-3 py-2 shadow-sm sm:mb-6 sm:px-4 sm:py-2.5">
          <span className="hidden shrink-0 text-xs font-semibold text-slate-500 sm:inline">
            Practice Focus:
          </span>
          <div className="no-scrollbar flex flex-1 snap-x items-center gap-1.5 overflow-x-auto md:flex-wrap">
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
                  className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${
                    active
                      ? 'bg-[#0E7C5B] text-white shadow-sm'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                  }`}
                >
                  <ModeIcon className="h-3.5 w-3.5" />
                  <span>{mode.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-500'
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
          /* Friendly Final Summary Screen */
          <div className="animate-stage-in mx-auto max-w-2xl rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#0E7C5B]">
                <Award className="h-8 w-8" />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#0E7C5B]">
                  {activeModeObj.label} · {sessionDeck.length} messages
                </span>
                {savedStats.bestScore > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                    <Trophy className="h-3 w-3 text-amber-600" />
                    Best: {savedStats.bestScore}/100
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
                {rankLabel}
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Click any message below to review why it was safe or a scam, or start a
                fresh mix from our {scenariosData.length}-case bank.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAFA] p-4 text-center">
                <div className="text-xs font-medium text-slate-500">
                  Trust Score
                </div>
                <div className="mt-1 font-display text-3xl font-extrabold text-[#0E7C5B]">
                  {trustScore}
                  <span className="text-sm font-medium text-slate-400">/100</span>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAFA] p-4 text-center">
                <div className="text-xs font-medium text-slate-500">
                  Correct Calls
                </div>
                <div className="mt-1 font-display text-3xl font-extrabold text-slate-900">
                  {correctCount}/{sessionDeck.length}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAFA] p-4 text-center">
                <div className="flex items-center justify-center gap-1 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5" /> Total Time
                </div>
                <div className="mt-1 font-mono text-3xl font-extrabold text-slate-900">
                  {totalSeconds}s
                </div>
              </div>
            </div>

            <div className="mt-7 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Case-by-Case Review
                </h3>
                <span className="text-[11px] text-slate-400">
                  Tap any row to inspect details
                </span>
              </div>
              {history.map((item, idx) => (
                <button
                  key={item.scenarioId}
                  type="button"
                  onClick={() => setReviewItem(item)}
                  className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-left text-sm transition hover:border-slate-300 hover:bg-slate-50/70"
                >
                  <div className="flex items-center gap-3">
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0E7C5B]" />
                    ) : (
                      <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <p className="font-semibold text-slate-900">
                        {idx + 1}. {item.category || item.platform}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.platform} · {item.isScam ? 'Scam' : 'Legitimate'} ·{' '}
                        {item.totalRedFlags > 0
                          ? `Flagged ${item.spottedCount} of ${item.totalRedFlags} clues`
                          : 'No red flags'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.isCorrect
                          ? 'bg-emerald-50 text-[#0E7C5B]'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {item.isCorrect ? 'Correct' : 'Missed'} · {item.timeSpent}s
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => startNewRound({ mode: practiceMode })}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E7C5B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B664B] active:scale-[0.98]"
              >
                <Shuffle className="h-4 w-4" />
                {practiceMode === 'all'
                  ? `Play New Mix (${DEFAULT_ROUND_SIZE})`
                  : `Replay ${activeModeObj.label}`}
              </button>

              {practiceMode !== 'all' ? (
                <button
                  type="button"
                  onClick={() => startNewRound({ mode: 'all' })}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4 text-slate-500" />
                  Try Random Mix ({DEFAULT_ROUND_SIZE})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    startNewRound({ mode: 'all', count: scenariosData.length })
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                >
                  <Layers className="h-4 w-4 text-slate-500" />
                  Full Deck ({scenariosData.length})
                </button>
              )}

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4 text-[#0E7C5B]" />
                    <span>Copied!</span>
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
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-sm font-semibold text-[#0E7C5B] transition hover:bg-emerald-100/80 active:scale-[0.98]"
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
              <DeviceFrame
                scenario={activeScenario}
                flaggedParts={flaggedParts}
                onTogglePart={handleTogglePart}
                senderFlagged={senderFlagged}
                onToggleSender={handleToggleSender}
              />
            </div>

            {/* Friendly Decision & Tips Sidebar (Desktop primary, Analyst/Hint on Mobile) */}
            <aside className="min-w-0 space-y-4 lg:col-span-5 xl:col-span-4">
              {/* Mobile-only Hint Banner if toggled from bottom bar */}
              {showHint && activeScenario.quickHint && (
                <div className="animate-slide-up flex items-start gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/90 p-3.5 text-xs leading-relaxed text-amber-900 shadow-sm lg:hidden">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{activeScenario.quickHint}</span>
                </div>
              )}

              <div className="hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6 lg:block">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      Message {currentIndex + 1} of {sessionDeck.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        startNewRound({
                          mode: practiceMode,
                          count: sessionDeck.length,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      title="Shuffle a new set of messages"
                    >
                      <RotateCcw className="h-2.5 w-2.5" />
                      Shuffle
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
                        flaggedTotal > 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Flag className="h-3 w-3" />
                      {flaggedTotal} {flaggedTotal === 1 ? 'clue' : 'clues'}
                    </span>
                    {flaggedTotal > 0 && (
                      <button
                        type="button"
                        onClick={handleClearFlags}
                        className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        title="Clear marked clues"
                        aria-label="Clear marked clues"
                      >
                        <Eraser className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="mt-2 font-display text-xl font-extrabold tracking-tight text-slate-900">
                  Would you trust this message?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Inspect carefully before you react. Tap any suspicious sentence,
                  sender, or address bar on the screen to mark clues for bonus points.
                </p>

                {/* Optional Hint Toggle */}
                {activeScenario.quickHint && (
                  <div className="mt-3">
                    {!showHint ? (
                      <button
                        type="button"
                        onClick={() => setShowHint(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 transition hover:text-amber-800"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Need a hint on where to look?</span>
                      </button>
                    ) : (
                      <div className="animate-slide-up flex items-start gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900">
                        <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{activeScenario.quickHint}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Primary Decision Buttons */}
                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => handleVerdict(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98]"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    <span>Report as Scam</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVerdict(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-semibold text-[#0E7C5B] transition hover:bg-emerald-100/80 active:scale-[0.98]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Looks Safe to Me</span>
                  </button>
                </div>

                {/* Quick Citizen Habits */}
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Quick checks before tapping:
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs text-slate-600">
                    <li className="flex items-center gap-2">
                      <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#0E7C5B]" />
                      <span>Does the sender match the real bank or agency?</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Link2 className="h-3.5 w-3.5 shrink-0 text-[#0E7C5B]" />
                      <span>Hover or tap links to inspect the exact domain spelling.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Eye className="h-3.5 w-3.5 shrink-0 text-[#0E7C5B]" />
                      <span>Watch for fake alerts, OTP requests, or upfront fees.</span>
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

      {/* Sticky Mobile Thumb-Zone Action Bar */}
      {!isFinished &&
        !feedback &&
        !showSafetyGuide &&
        !showTutorial &&
        activeScenario && (
        <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-3.5 pt-2.5 shadow-[0_-10px_30px_-10px_rgba(15,23,42,0.14)] backdrop-blur-md lg:hidden">
          <div className="mx-auto max-w-lg">
            {/* Micro utility row */}
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold ${
                    flaggedTotal > 0
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Flag className="h-3 w-3" />
                  {flaggedTotal} {flaggedTotal === 1 ? 'clue' : 'clues'}
                </span>
                {flaggedTotal > 0 && (
                  <button
                    type="button"
                    onClick={handleClearFlags}
                    className="rounded-full bg-slate-100 p-1 text-slate-500 active:scale-95"
                    aria-label="Clear marked clues"
                  >
                    <Eraser className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {activeScenario.quickHint && (
                  <button
                    type="button"
                    onClick={() => setShowHint((prev) => !prev)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold transition active:scale-95 ${
                      showHint
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <Lightbulb className="h-3 w-3" />
                    <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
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
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 active:scale-95"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Shuffle</span>
                </button>
              </div>
            </div>

            {/* Side-by-side Thumb Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleVerdict(true)}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-sm font-bold text-white shadow-sm transition active:scale-[0.97]"
              >
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>Report Scam</span>
              </button>

              <button
                type="button"
                onClick={() => handleVerdict(false)}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm font-bold text-[#0E7C5B] transition active:scale-[0.97]"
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
