import React from 'react';
import {
  Award,
  Trophy,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Shuffle,
  Sparkles,
  Layers,
  Share2,
  Check,
  BookOpen,
} from 'lucide-react';
import { DEFAULT_ROUND_SIZE, MARATHON_ROUND_SIZE } from '../utils/deck';

/** End-of-round summary with the case-by-case archive and replay/share actions. */
export default function ResultsScreen({
  modeLabel,
  practiceMode,
  deckLength,
  bestScore,
  rankLabel,
  archiveSize,
  trustScore,
  correctCount,
  totalSeconds,
  history,
  shareStatus,
  onReview,
  onStartRound,
  onShare,
  onOpenSafetyGuide,
}) {
  return (
    <div className="animate-stage-in brutal-card mx-auto max-w-2xl p-5 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center border-2 border-ink bg-acid text-ink shadow-brutal-3">
          <Award className="h-7 w-7" />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="border-2 border-ink bg-acid px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
            {modeLabel} · {deckLength} CASES
          </span>
          {bestScore > 0 && (
            <span className="inline-flex items-center gap-1 border-2 border-ink bg-white px-3 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
              <Trophy className="h-3 w-3" />
              BEST: {bestScore}/100
            </span>
          )}
        </div>
        <h2 className="mt-3 font-serif text-2xl font-bold text-ink sm:text-3xl">
          {rankLabel}
        </h2>
        <p className="mt-2 max-w-md text-sm text-neutral-600">
          Click any case below to inspect why it was safe or a scam, or start a
          fresh mix from our {archiveSize}-case archive.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border-2 border-ink bg-acid p-4 text-center shadow-brutal-3">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
            Trust Score
          </div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink">
            {trustScore}
            <span className="font-mono text-sm font-bold opacity-70">/100</span>
          </div>
        </div>
        <div className="border-2 border-ink bg-white p-4 text-center shadow-brutal-3">
          <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            Correct Calls
          </div>
          <div className="mt-1 font-serif text-3xl font-bold text-ink">
            {correctCount}/{deckLength}
          </div>
        </div>
        <div className="border-2 border-ink bg-parchment p-4 text-center shadow-brutal-3">
          <div className="flex items-center justify-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            <Clock className="h-3.5 w-3.5" /> Total Time
          </div>
          <div className="mt-1 font-mono text-3xl font-bold text-ink">
            {totalSeconds}s
          </div>
        </div>
      </div>

      <div className="mt-7 space-y-2.5">
        <div className="flex items-center justify-between border-b-2 border-ink pb-2">
          <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            Case-by-Case Archive
          </h3>
          <span className="font-mono text-[11px] uppercase text-neutral-500">
            Tap row to review
          </span>
        </div>
        {history.map((item, idx) => (
          <button
            key={item.scenarioId}
            type="button"
            onClick={() => onReview(item)}
            className="flex w-full flex-wrap items-center justify-between gap-3 border-2 border-ink bg-white px-4 py-3 text-left text-sm shadow-brutal-2 transition hover:bg-parchment"
          >
            <div className="flex items-center gap-3">
              {item.isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-ink" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-alert" />
              )}
              <div>
                <p className="font-serif text-base font-bold text-ink">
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
                className={`border border-ink px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${
                  item.isCorrect
                    ? 'bg-acid text-ink'
                    : 'bg-alert text-white'
                }`}
              >
                {item.isCorrect ? 'Passed' : 'Missed'} · {item.timeSpent}s
              </span>
              <ChevronRight className="h-4 w-4 text-ink" />
            </div>
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => onStartRound({ mode: practiceMode })}
          className="brutal-btn inline-flex items-center gap-2 bg-acid px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
        >
          <Shuffle className="h-4 w-4" />
          {practiceMode === 'all'
            ? `New Random Mix (${DEFAULT_ROUND_SIZE})`
            : `Replay ${modeLabel}`}
        </button>

        {practiceMode !== 'all' ? (
          <button
            type="button"
            onClick={() => onStartRound({ mode: 'all' })}
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            <Sparkles className="h-4 w-4" />
            Random Mix ({DEFAULT_ROUND_SIZE})
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onStartRound({ mode: 'all', count: MARATHON_ROUND_SIZE })
            }
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            <Layers className="h-4 w-4" />
            Marathon ({Math.min(MARATHON_ROUND_SIZE, archiveSize)})
          </button>
        )}

        <button
          type="button"
          onClick={onShare}
          className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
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
          onClick={onOpenSafetyGuide}
          className="brutal-btn inline-flex items-center gap-2 bg-ink px-4 py-2.5 font-mono text-xs font-bold uppercase text-acid"
        >
          <BookOpen className="h-4 w-4" />
          <span>Safety Guide</span>
        </button>
      </div>
    </div>
  );
}
