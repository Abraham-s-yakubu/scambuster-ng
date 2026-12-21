import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Flag,
  CheckCircle2,
  Circle,
  Code2,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import AnalystPanel from './AnalystPanel';
import Confetti from './Confetti';
import useDialogFocus from '../hooks/useDialogFocus';

export default function FeedbackModal({
  scenario,
  userSaidScam,
  isCorrect,
  scoreDelta,
  flaggedParts,
  senderFlagged,
  analystMode,
  isLastScenario,
  isReviewMode = false,
  onNext,
}) {
  const [showForensics, setShowForensics] = useState(analystMode);
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);

  useEffect(() => {
    if (!isReviewMode) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isReviewMode, onNext]);

  const actualRedFlagParts = scenario.messageParts.filter((p) => p.isRedFlag);
  const spottedPartsCount = actualRedFlagParts.filter((p) =>
    flaggedParts.includes(p.id)
  ).length;

  const totalPossibleFlags =
    actualRedFlagParts.length + (scenario.senderIsRedFlag ? 1 : 0);
  const totalSpotted =
    spottedPartsCount + (scenario.senderIsRedFlag && senderFlagged ? 1 : 0);

  // Things the player flagged that are actually fine.
  const falseFlaggedParts = scenario.messageParts.filter(
    (p) => flaggedParts.includes(p.id) && !p.isRedFlag
  );
  const falseSenderFlag = senderFlagged && !scenario.senderIsRedFlag;

  const headline = isCorrect
    ? scenario.isScam
      ? 'Nice catch — that was a scam!'
      : 'Good eye — this message is safe'
    : scenario.isScam
    ? 'Careful — that one was a scam'
    : 'Actually, this one is legitimate';

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={isReviewMode ? onNext : undefined}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in modal-panel custom-scrollbar w-full max-w-2xl overflow-x-hidden overflow-y-auto border-2 border-ink bg-white shadow-brutal-6 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center border-b border-ink/10 bg-parchment py-2 sm:hidden">
          <div className="h-1 w-10 bg-ink" />
        </div>

        {/* Header */}
        <div
          className={`sticky top-0 z-10 flex items-start justify-between gap-4 border-b-2 border-ink px-4 py-4 sm:px-6 sm:py-5 ${
            isCorrect ? 'bg-acid' : 'animate-shake bg-alert text-white'
          }`}
        >
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`animate-stamp relative mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ink shadow-brutal-2 ${
                isCorrect
                  ? 'bg-white text-ink'
                  : 'bg-ink text-white'
              }`}
            >
              {isCorrect ? (
                <ShieldCheck className="h-5 w-5" />
              ) : (
                <ShieldAlert className="h-5 w-5" />
              )}
              {isCorrect && <Confetti className="left-1/2 top-1/2" />}
            </div>
            <div className="min-w-0">
              {scenario.category && (
                <span className="mb-1 inline-block border border-ink bg-white px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                  {scenario.category}
                </span>
              )}
              <h2
                id="feedback-modal-title"
                className={`font-serif text-lg font-bold sm:text-xl ${
                  isCorrect ? 'text-ink' : 'text-white'
                }`}
              >
                {headline}
              </h2>
              <p
                className={`mt-0.5 font-mono text-[11px] ${
                  isCorrect ? 'text-ink/80' : 'text-white/90'
                }`}
              >
                YOU: {userSaidScam ? 'SCAM' : 'SAFE'} · REALITY:{' '}
                {scenario.isScam ? 'DIGITAL SCAM' : 'GENUINE'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!isReviewMode && typeof scoreDelta === 'number' && (
              <div className="border-2 border-ink bg-white px-3 py-1 text-center text-ink shadow-brutal-2">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  Trust
                </div>
                <div className="font-mono text-sm font-bold">
                  {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta}
                </div>
              </div>
            )}

            {isReviewMode && (
              <button
                type="button"
                onClick={onNext}
                className="border-2 border-ink bg-white p-1.5 text-ink shadow-brutal-2"
                aria-label="Close case review"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
          {/* Plain-English Explanation */}
          <div className="border-2 border-ink bg-parchment p-4">
            <h3 className="font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
              Why This Matters
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {scenario.citizenExplanation}
            </p>
          </div>

          {/* Red Flags Checklist */}
          {scenario.isScam && totalPossibleFlags > 0 && (
            <div className="border-2 border-ink bg-white p-4">
              <div className="flex items-center justify-between border-b border-ink/20 pb-2.5">
                <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                  <Flag className="h-3.5 w-3.5 text-alert" />
                  Clues Inside Message
                </h3>
                <span className="border border-ink bg-acid px-2 py-0.5 font-mono text-[11px] font-bold text-ink">
                  {totalSpotted}/{totalPossibleFlags} FLAGGED
                </span>
              </div>

              <ul className="mt-3 space-y-2">
                {scenario.senderIsRedFlag && (
                  <li className="flex items-start gap-2.5 border border-ink/30 bg-parchment p-3 text-xs">
                    {senderFlagged ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                    )}
                    <div className="min-w-0">
                      <span className="font-bold text-ink">
                        Suspicious sender / domain:{' '}
                      </span>
                      <span className="break-all font-mono text-alert">
                        {scenario.browserUrl && scenario.platform === 'Web Portal'
                          ? scenario.browserUrl
                          : scenario.sender}
                      </span>
                    </div>
                  </li>
                )}

                {actualRedFlagParts.map((part) => {
                  const spotted = flaggedParts.includes(part.id);
                  return (
                    <li
                      key={part.id}
                      className="flex items-start gap-2.5 border border-ink/30 bg-parchment p-3 text-xs"
                    >
                      {spotted ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                      )}
                      <div className="min-w-0">
                        <p className="break-words font-bold text-ink">
                          “{part.text.trim()}”
                        </p>
                        {part.isLink && part.trueUrl && (
                          <p className="mt-1 break-all font-mono text-[11px] text-ink underline">
                            Real link: {part.trueUrl}
                          </p>
                        )}
                        {part.hint && (
                          <p className="mt-1 text-neutral-700">{part.hint}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Clues the player flagged that were not actually suspicious */}
          {(falseFlaggedParts.length > 0 || falseSenderFlag) && (
            <div className="border-2 border-dashed border-ink bg-blush p-4">
              <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                <Flag className="h-3.5 w-3.5 text-alert" />
                You Flagged These, But They Were Fine
              </h3>
              <ul className="mt-3 space-y-2">
                {falseSenderFlag && (
                  <li className="border border-ink/30 bg-white p-3 text-xs">
                    <span className="font-bold text-ink">Sender: </span>
                    <span className="break-all font-mono">{scenario.sender}</span>
                  </li>
                )}
                {falseFlaggedParts.map((part) => (
                  <li
                    key={part.id}
                    className="break-words border border-ink/30 bg-white p-3 text-xs font-bold text-ink"
                  >
                    “{part.text.trim()}”
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-neutral-700">
                Flagging harmless parts cancels out correct clues, so only mark what
                genuinely looks wrong.
              </p>
            </div>
          )}

          {/* Safe Signals Checklist */}
          {!scenario.isScam && scenario.safeSignals?.length > 0 && (
            <div className="border-2 border-ink bg-acid/25 p-4">
              <h3 className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-ink">
                <ShieldCheck className="h-4 w-4" />
                Signs This Message Is Authentic
              </h3>
              <ul className="mt-3 space-y-2">
                {scenario.safeSignals.map((signal) => (
                  <li
                    key={signal}
                    className="flex items-start gap-2.5 border border-ink bg-white p-3 text-xs text-ink"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                    <span>{signal}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Expandable Analyst Forensics */}
          <div>
            <button
              type="button"
              onClick={() => setShowForensics((prev) => !prev)}
              className="flex w-full items-center justify-between border-2 border-ink bg-parchment px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink transition hover:bg-acid/40"
            >
              <span className="flex items-center gap-2">
                <Code2 className="h-4 w-4" />
                Analyst & Dev Forensics
              </span>
              {showForensics ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showForensics && (
              <div className="animate-slide-up mt-3">
                <AnalystPanel analystData={scenario.analystData} compact />
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="safe-bottom sticky bottom-0 z-10 flex items-center justify-end border-t-2 border-ink bg-parchment px-4 pt-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onNext}
            className="brutal-btn inline-flex w-full items-center justify-center gap-2 bg-acid px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-ink sm:w-auto sm:py-2.5"
          >
            <span>
              {isReviewMode
                ? 'Back to Results'
                : isLastScenario
                ? 'See Your Results'
                : 'Next Message'}
            </span>
            {!isReviewMode && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
