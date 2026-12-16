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
  const trustBg =
    trustScore >= 75
      ? 'bg-[#CCFF00] text-[#111111]'
      : trustScore >= 45
      ? 'bg-white text-[#111111]'
      : 'bg-[#FF3B30] text-white';

  const currentStep = isFinished ? totalScenarios : currentIndex + 1;

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#111111] bg-white">
      <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Editorial Brutalist Brand */}
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#111111] bg-[#CCFF00] text-[#111111] shadow-[2px_2px_0px_#111111] sm:h-10 sm:w-10">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="hidden font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500 sm:inline">
                  THE
                </span>
                <h1 className="truncate font-serif text-lg font-bold tracking-tight text-[#111111] sm:text-xl">
                  ScamBuster <em className="font-semibold italic">NG</em>
                </h1>
              </div>
              <p className="hidden font-mono text-[10px] uppercase tracking-wider text-neutral-500 sm:block">
                Digital Defense · Nigeria
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Trust Score */}
            <div
              className={`flex items-center gap-1.5 border-2 border-[#111111] px-2.5 py-1 font-mono text-[11px] font-bold shadow-[2px_2px_0px_#111111] transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${trustBg}`}
            >
              <span className="hidden uppercase sm:inline">Trust</span>
              <span className="tabular-nums">
                {trustScore}
                <span className="opacity-70">/100</span>
              </span>
            </div>

            {/* Timer (Desktop inline) */}
            <div
              className="hidden items-center gap-1.5 border-2 border-[#111111] bg-[#F4F1EA] px-2.5 py-1.5 font-mono text-xs font-bold text-[#111111] md:flex"
              title="Time spent on current message"
            >
              <Clock className="h-3.5 w-3.5" />
              <span className="tabular-nums">{formatTime(elapsedSeconds)}</span>
            </div>

            {/* Progress (Desktop inline) */}
            <div className="hidden items-center gap-2 border-2 border-[#111111] bg-white px-2.5 py-1.5 md:flex">
              <span className="font-mono text-xs font-bold tabular-nums text-[#111111]">
                {currentStep}/{totalScenarios}
              </span>
              <div className="flex items-center gap-1">
                {scenarios.map((s, idx) => {
                  const done = completedIds.includes(s.id);
                  const active = !isFinished && idx === currentIndex;
                  return (
                    <span
                      key={s.id}
                      className={`h-2 border border-[#111111] transition-all duration-200 ${
                        active
                          ? 'w-4 bg-[#CCFF00]'
                          : done
                          ? 'w-2 bg-[#111111]'
                          : 'w-2 bg-white'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* How to Play */}
            <button
              type="button"
              onClick={onOpenTutorial}
              className="brutal-btn flex h-8 w-8 items-center justify-center bg-white text-[#111111] sm:h-auto sm:w-auto sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:font-mono sm:text-xs sm:font-bold sm:uppercase"
              title="How to Play Tutorial"
              aria-label="How to Play Tutorial"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Tour</span>
            </button>

            {/* Safety Guide */}
            <button
              type="button"
              onClick={onOpenSafetyGuide}
              className="brutal-btn flex h-8 items-center gap-1.5 bg-white px-2.5 font-mono text-[11px] font-bold uppercase text-[#111111] sm:h-auto sm:py-1.5 sm:text-xs"
              title="Nigeria Digital Safety Guide"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Guide</span>
            </button>

            {/* Analyst / Dev Mode Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={analystMode}
              onClick={onToggleAnalystMode}
              className={`brutal-btn flex h-8 items-center gap-1.5 px-2.5 font-mono text-[11px] font-bold uppercase sm:h-auto sm:py-1.5 sm:text-xs ${
                analystMode
                  ? 'bg-[#111111] text-[#CCFF00]'
                  : 'bg-white text-[#111111]'
              }`}
              title="Toggle Analyst / Dev Mode"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Dev Mode</span>
              <span className="md:hidden">Dev</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Progress & Timer Strip */}
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t-2 border-[#111111] pt-2 md:hidden">
          <div className="flex flex-1 items-center gap-2">
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#111111]">
              CASE {currentStep}/{totalScenarios}
            </span>
            <div className="flex flex-1 items-center gap-1">
              {scenarios.map((s, idx) => {
                const done = completedIds.includes(s.id);
                const active = !isFinished && idx === currentIndex;
                return (
                  <span
                    key={s.id}
                    className={`h-2 flex-1 border border-[#111111] transition-all duration-200 ${
                      active
                        ? 'bg-[#CCFF00]'
                        : done
                        ? 'bg-[#111111]'
                        : 'bg-[#F4F1EA]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-[#111111]">
            <Clock className="h-3 w-3" />
            <span className="tabular-nums">{formatTime(elapsedSeconds)}</span>
          </div>
        </div>
      </div>

      {/* Brutalist Acid-Lime Flash Ticker Bar (Desktop) */}
      <div className="hidden border-t-2 border-[#111111] bg-[#CCFF00] px-6 py-1 sm:block">
        <div className="mx-auto flex max-w-7xl items-center gap-3 text-xs">
          <span className="border border-[#111111] bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
            FLASH
          </span>
          <p className="truncate font-serif italic text-[#111111]">
            Verify senders, hover or tap links to check true domains, and never share 6-digit OTPs — stay scam-proof across Nigeria.
          </p>
        </div>
      </div>
    </header>
  );
}
