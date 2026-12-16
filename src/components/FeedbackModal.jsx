import React, { useEffect, useState } from 'react';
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

  const headline = isCorrect
    ? scenario.isScam
      ? 'Nice catch — that was a scam!'
      : 'Good eye — this message is safe'
    : scenario.isScam
    ? 'Careful — that one was a scam'
    : 'Actually, this one is legitimate';

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      onClick={isReviewMode ? onNext : undefined}
    >
      <div
        className="animate-sheet-in custom-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>
        {/* Header */}
        <div
          className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${
            isCorrect
              ? 'border-emerald-100 bg-emerald-50/80'
              : 'border-rose-100 bg-rose-50/80'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm ${
                isCorrect ? 'bg-[#0E7C5B]' : 'bg-rose-600'
              }`}
            >
              {isCorrect ? (
                <ShieldCheck className="h-6 w-6" />
              ) : (
                <ShieldAlert className="h-6 w-6" />
              )}
            </div>
            <div>
              {scenario.category && (
                <span className="mb-1 inline-block rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                  {scenario.category}
                </span>
              )}
              <h2
                id="feedback-modal-title"
                className="font-display text-lg font-extrabold text-slate-900 sm:text-xl"
              >
                {headline}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Your answer:{' '}
                <span className="font-semibold text-slate-900">
                  {userSaidScam ? 'Report as Scam' : 'Looks Safe'}
                </span>{' '}
                · Reality:{' '}
                <span
                  className={`font-semibold ${
                    scenario.isScam ? 'text-rose-700' : 'text-[#0E7C5B]'
                  }`}
                >
                  {scenario.isScam ? 'Digital Scam' : 'Genuine Message'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isReviewMode && typeof scoreDelta === 'number' && (
              <div
                className={`shrink-0 rounded-2xl border px-3.5 py-1.5 text-center ${
                  scoreDelta >= 0
                    ? 'border-emerald-200 bg-white text-[#0E7C5B]'
                    : 'border-rose-200 bg-white text-rose-700'
                }`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Trust
                </div>
                <div className="font-mono text-base font-extrabold">
                  {scoreDelta >= 0 ? `+${scoreDelta}` : scoreDelta}
                </div>
              </div>
            )}

            {isReviewMode && (
              <button
                type="button"
                onClick={onNext}
                className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-900"
                aria-label="Close case review"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="space-y-5 p-6">
          {/* Plain-English Explanation */}
          <div className="rounded-2xl border border-slate-200/80 bg-[#FAFAFA] p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0E7C5B]">
              Why this matters
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {scenario.citizenExplanation}
            </p>
          </div>

          {/* Red Flags Checklist (for scams) */}
          {scenario.isScam && totalPossibleFlags > 0 && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <Flag className="h-3.5 w-3.5 text-rose-600" />
                  Clues inside this message
                </h3>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  {totalSpotted} of {totalPossibleFlags} flagged
                </span>
              </div>

              <ul className="mt-3 space-y-2">
                {scenario.senderIsRedFlag && (
                  <li className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs">
                    {senderFlagged ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                    )}
                    <div>
                      <span className="font-semibold text-slate-900">
                        Suspicious sender / domain:{' '}
                      </span>
                      <span className="font-mono text-rose-700">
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
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-xs"
                    >
                      {spotted ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <div>
                        <p className="font-semibold text-slate-900">
                          “{part.text.trim()}”
                        </p>
                        {part.isLink && part.trueUrl && (
                          <p className="mt-1 font-mono text-[11px] text-amber-700">
                            Real link: {part.trueUrl}
                          </p>
                        )}
                        {part.hint && (
                          <p className="mt-1 text-slate-600">{part.hint}</p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Safe Signals Checklist (for legitimate messages) */}
          {!scenario.isScam && scenario.safeSignals?.length > 0 && (
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0E7C5B]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Signs this message is authentic
              </h3>
              <ul className="mt-3 space-y-2">
                {scenario.safeSignals.map((signal) => (
                  <li
                    key={signal}
                    className="flex items-start gap-2.5 rounded-xl bg-white p-3 text-xs text-slate-700 shadow-sm"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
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
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <span className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-slate-600" />
                Developer & Analyst Breakdown (SPF, DKIM, Code Fix)
              </span>
              {showForensics ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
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
        <div className="safe-bottom flex items-center justify-end border-t border-slate-100 bg-slate-50/70 px-6 pt-3.5 sm:py-4">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E7C5B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B664B] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#0E7C5B]/40 sm:w-auto sm:py-2.5"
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
