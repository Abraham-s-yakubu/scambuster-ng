import React from 'react';
import { ShieldCheck, Clock, Code2, BookOpen, HelpCircle } from 'lucide-react';

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Navbar({
  trustScore,
  elapsedSeconds,
  currentIndex,
  totalScenarios,
  analystMode,
  onToggleAnalystMode,
  onOpenSafetyGuide,
  onOpenTutorial,
  completedIds,
  scenarios,
  isFinished,
}) {
  const trustTone =
    trustScore >= 75
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : trustScore >= 45
      ? 'bg-amber-50 text-amber-800 border-amber-200'
      : 'bg-rose-50 text-rose-800 border-rose-200';

  const trustDot =
    trustScore >= 75
      ? 'bg-emerald-500'
      : trustScore >= 45
      ? 'bg-amber-500'
      : 'bg-rose-500';

  const currentStep = isFinished ? totalScenarios : currentIndex + 1;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#0E7C5B] text-white shadow-sm sm:h-10 sm:w-10">
              <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="truncate font-display text-[15px] font-extrabold tracking-tight text-slate-900 sm:text-lg">
                  ScamBuster <span className="text-[#0E7C5B]">NG</span>
                </h1>
                <span
                  className="hidden h-2.5 w-4 shrink-0 overflow-hidden rounded-[2px] border border-slate-200 sm:inline-flex"
                  aria-hidden="true"
                  title="Nigeria"
                >
                  <span className="w-1/3 bg-[#0E7C5B]" />
                  <span className="w-1/3 bg-white" />
                  <span className="w-1/3 bg-[#0E7C5B]" />
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                Spot digital scams before you tap
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {/* Trust Score */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors duration-300 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-xs ${trustTone}`}
            >
              <span className={`h-2 w-2 rounded-full transition-colors ${trustDot}`} />
              <span className="hidden sm:inline">Trust</span>
              <span className="font-mono text-xs font-bold tabular-nums sm:text-sm">
                {trustScore}
                <span className="font-normal opacity-70">/100</span>
              </span>
            </div>

            {/* Timer (Desktop inline, mobile below) */}
            <div
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 md:flex"
              title="Time spent on current message"
            >
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-mono font-semibold tabular-nums text-slate-800">
                {formatTime(elapsedSeconds)}
              </span>
            </div>

            {/* Progress (Desktop inline, mobile below) */}
            <div className="hidden items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 md:flex">
              <span className="text-xs font-semibold tabular-nums text-slate-700">
                {currentStep} / {totalScenarios}
              </span>
              <div className="flex items-center gap-1">
                {scenarios.map((s, idx) => {
                  const done = completedIds.includes(s.id);
                  const active = !isFinished && idx === currentIndex;
                  return (
                    <span
                      key={s.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        active
                          ? 'w-4 bg-[#0E7C5B]'
                          : done
                          ? 'w-1.5 bg-emerald-400'
                          : 'w-1.5 bg-slate-300'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* How to Play Tutorial */}
            <button
              type="button"
              onClick={onOpenTutorial}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-[#0E7C5B] active:scale-95 sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs sm:font-semibold"
              title="How to Play Tutorial"
              aria-label="How to Play Tutorial"
            >
              <HelpCircle className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden lg:inline">How to Play</span>
            </button>

            {/* Safety Guide */}
            <button
              type="button"
              onClick={onOpenSafetyGuide}
              className="flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50/60 hover:text-[#0E7C5B] active:scale-95 sm:h-auto sm:px-3 sm:py-1.5"
              title="Nigeria Digital Safety Guide"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#0E7C5B]" />
              <span className="hidden sm:inline">Safety Guide</span>
              <span className="sm:hidden">Guide</span>
            </button>

            {/* Analyst / Dev Mode Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={analystMode}
              onClick={onToggleAnalystMode}
              className={`flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition-all active:scale-95 sm:h-auto sm:gap-2 sm:px-3 sm:py-1.5 ${
                analystMode
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
              title="Toggle Analyst / Dev Mode"
            >
              <Code2
                className={`h-3.5 w-3.5 ${
                  analystMode ? 'text-emerald-400' : 'text-slate-500'
                }`}
              />
              <span className="hidden md:inline">Analyst / Dev Mode</span>
              <span className="md:hidden">Dev</span>
              <span
                className={`hidden h-4 w-7 items-center rounded-full p-0.5 transition-colors sm:inline-flex ${
                  analystMode ? 'bg-[#0E7C5B]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    analystMode ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Progress & Timer Strip */}
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-slate-100 pt-2 md:hidden">
          <div className="flex flex-1 items-center gap-2">
            <span className="text-[11px] font-semibold tabular-nums text-slate-600">
              {currentStep}/{totalScenarios}
            </span>
            <div className="flex flex-1 items-center gap-1">
              {scenarios.map((s, idx) => {
                const done = completedIds.includes(s.id);
                const active = !isFinished && idx === currentIndex;
                return (
                  <span
                    key={s.id}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      active
                        ? 'bg-[#0E7C5B]'
                        : done
                        ? 'bg-emerald-300'
                        : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
            <Clock className="h-3 w-3 text-slate-400" />
            <span className="font-mono font-semibold tabular-nums">
              {formatTime(elapsedSeconds)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
