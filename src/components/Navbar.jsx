import React from 'react';
import { ShieldCheck, Clock, Code2, BookOpen, HelpCircle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import ClockText from './ClockText';

export default function Navbar({
  trustScore,
  clock,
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
  const { t } = useLanguage();
  const trustBg =
    trustScore >= 75
      ? 'bg-brand-300 text-ink'
      : trustScore >= 45
      ? 'bg-white text-ink'
      : 'bg-alert text-white';

  const currentStep = isFinished ? totalScenarios : currentIndex + 1;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3">
        <div className="flex items-center justify-between gap-2">
          {/* Brand */}
          <div className="logo-wiggle flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft-2 max-[359px]:hidden sm:h-10 sm:w-10">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="truncate font-serif text-base font-bold tracking-tight text-ink min-[400px]:text-lg sm:text-xl">
                  ScamBuster <em className="font-semibold italic">NG</em>
                </h1>
              </div>
              <p className="hidden font-mono text-[11px] uppercase tracking-wider text-neutral-500 sm:block">
                Scam practice for Nigeria
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Trust Score */}
            <div
              className={`flex items-center gap-1.5 rounded-2xl border-2 border-line px-2.5 py-1 font-mono text-[11px] font-bold shadow-soft-2 transition-colors sm:px-3 sm:py-1.5 sm:text-xs ${trustBg}`}
            >
              <span className="hidden uppercase sm:inline">{t('nav.trust')}</span>
              <span key={trustScore} className="animate-pop inline-block tabular-nums">
                {trustScore}
                <span className="opacity-70">/100</span>
              </span>
            </div>

            {/* Timer (Desktop inline) */}
            <div
              className="hidden items-center gap-1.5 rounded-2xl border-2 border-line bg-parchment px-2.5 py-1.5 font-mono text-xs font-bold text-ink md:flex"
              title={t('nav.timeTitle')}
            >
              <Clock className="h-3.5 w-3.5" />
              <ClockText clock={clock} />
            </div>

            {/* Progress (Desktop inline) */}
            <div className="hidden items-center gap-2 rounded-2xl border-2 border-line bg-white px-2.5 py-1.5 md:flex">
              <span className="font-mono text-xs font-bold tabular-nums text-ink">
                {currentStep}/{totalScenarios}
              </span>
              <div className="flex items-center gap-1">
                {scenarios.map((s, idx) => {
                  const done = completedIds.includes(s.id);
                  const active = !isFinished && idx === currentIndex;
                  return (
                    <span
                      key={s.id}
                      className={`h-2 rounded-md border border-line transition-[width,background-color,opacity] duration-200 ${
                        active
                          ? 'w-4 bg-brand-300'
                          : done
                          ? 'animate-pop w-2 bg-ink'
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
              className="brutal-btn flex h-8 w-8 items-center justify-center bg-white text-ink sm:h-auto sm:w-auto sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:font-mono sm:text-xs sm:font-bold sm:uppercase"
              title={t('nav.tourTitle')}
              aria-label={t('nav.tourTitle')}
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">{t('nav.tour')}</span>
            </button>

            {/* Safety Guide */}
            <button
              type="button"
              onClick={onOpenSafetyGuide}
              className="brutal-btn flex h-8 w-8 items-center justify-center gap-1.5 bg-white font-mono text-[11px] font-bold uppercase text-ink sm:h-auto sm:w-auto sm:px-2.5 sm:py-1.5 sm:text-xs"
              title={t('nav.guideTitle')}
              aria-label={t('nav.guideTitle')}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('nav.guide')}</span>
            </button>

            {/* Analyst / Dev Mode Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={analystMode}
              onClick={onToggleAnalystMode}
              className={`brutal-btn flex h-8 w-8 items-center justify-center gap-1.5 font-mono text-[11px] font-bold uppercase sm:h-auto sm:w-auto sm:px-2.5 sm:py-1.5 sm:text-xs ${
                analystMode
                  ? 'bg-ink text-brand-300'
                  : 'bg-white text-ink'
              }`}
              title="Toggle Analyst / Dev Mode"
              aria-label="Toggle Analyst / Dev Mode"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dev Mode</span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Progress & Timer Strip */}
        <div className="mt-2.5 flex items-center justify-between gap-3 border-t-2 border-line pt-2 md:hidden">
          <div className="flex flex-1 items-center gap-2">
            <span className="font-mono text-[11px] font-bold tabular-nums text-ink">
              {t('nav.case')} {currentStep}/{totalScenarios}
            </span>
            <div className="flex flex-1 items-center gap-1">
              {scenarios.map((s, idx) => {
                const done = completedIds.includes(s.id);
                const active = !isFinished && idx === currentIndex;
                return (
                  <span
                    key={s.id}
                    className={`h-2 flex-1 rounded-md border border-line transition-[width,background-color,opacity] duration-200 ${
                      active
                        ? 'bg-brand-300'
                        : done
                        ? 'animate-pop bg-ink'
                        : 'bg-parchment'
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-1 font-mono text-[11px] font-bold text-ink">
            <Clock className="h-3 w-3" />
            <ClockText clock={clock} />
          </div>
        </div>
      </div>
      <div className="hidden border-t border-brand-200 bg-brand-50 px-6 py-1.5 sm:block">
        <p className="mx-auto max-w-7xl truncate text-xs text-brand-900">{t('nav.ticker')}</p>
      </div>
    </header>
  );
}
