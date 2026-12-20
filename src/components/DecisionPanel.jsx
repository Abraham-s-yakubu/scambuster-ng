import React from 'react';
import {
  Flag,
  Eraser,
  RotateCcw,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Link2,
  Eye,
} from 'lucide-react';

/** Desktop decision card: clue counter, hint, verdict buttons and quick checks. */
export default function DecisionPanel({
  currentIndex,
  deckLength,
  flaggedTotal,
  showHint,
  quickHint,
  onShowHint,
  onClearFlags,
  onShuffle,
  onVerdict,
}) {
  return (
    <div className="brutal-card hidden p-5 sm:p-6 lg:block">
      <div className="flex items-center justify-between gap-2 border-b-2 border-ink pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold uppercase text-ink">
            CASE {currentIndex + 1}/{deckLength}
          </span>
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex items-center gap-1 border border-ink bg-parchment px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink transition hover:bg-acid"
            title="Shuffle a new set of messages"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Shuffle
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 border border-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
              flaggedTotal > 0
                ? 'bg-blush text-ink'
                : 'bg-parchment text-ink'
            }`}
          >
            <Flag className="h-3 w-3 text-alert" />
            {flaggedTotal} {flaggedTotal === 1 ? 'CLUE' : 'CLUES'}
          </span>
          {flaggedTotal > 0 && (
            <button
              type="button"
              onClick={onClearFlags}
              className="border border-ink bg-white p-1 text-ink hover:bg-parchment"
              title="Clear marked clues"
              aria-label="Clear marked clues"
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-ink">
        Would you <em className="italic">trust</em> this message?
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-700">
        Tap any suspicious phrase, sender, or address bar inside the screen
        to flag clues for bonus Trust points. Wrong flags cancel out
        correct ones.
      </p>

      {/* Optional Hint Toggle */}
      {quickHint && (
        <div className="mt-3">
          {!showHint ? (
            <button
              type="button"
              onClick={onShowHint}
              className="inline-flex items-center gap-1.5 border border-ink bg-parchment px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-ink transition hover:bg-acid"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>Need a hint?</span>
            </button>
          ) : (
            <div className="animate-slide-up flex items-start gap-2 border-2 border-ink bg-acid p-3 text-xs leading-relaxed text-ink">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{quickHint}</span>
            </div>
          )}
        </div>
      )}

      {/* Primary Decision Buttons */}
      <div className="mt-5 space-y-3">
        <button
          type="button"
          onClick={() => onVerdict(true)}
          className="brutal-btn flex w-full items-center justify-center gap-2 bg-alert px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-white"
        >
          <ShieldAlert className="h-4 w-4" />
          <span>Report as Scam</span>
        </button>

        <button
          type="button"
          onClick={() => onVerdict(false)}
          className="brutal-btn flex w-full items-center justify-center gap-2 bg-acid px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Looks Safe to Me</span>
        </button>
      </div>

      {/* Dashed Editorial Quick Checks */}
      <div className="mt-5 border-2 border-dashed border-ink/40 bg-parchment p-3.5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
          Quick Checks
        </p>
        <ul className="mt-2 space-y-2 text-xs text-ink">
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
  );
}
