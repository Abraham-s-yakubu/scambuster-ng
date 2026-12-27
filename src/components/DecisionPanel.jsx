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
import { useLanguage } from '../i18n/LanguageContext';
import { pulse } from '../utils/motion';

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
  const { t } = useLanguage();
  return (
    <div className="brutal-card hidden p-5 sm:p-6 lg:block">
      <div className="flex items-center justify-between gap-2 border-b-2 border-line pb-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold uppercase text-ink">
            {t('decision.case')} {currentIndex + 1}/{deckLength}
          </span>
          {onShuffle && (
          <button
            type="button"
            onClick={onShuffle}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-parchment px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink transition hover:bg-brand-300"
            title={t('decision.shuffleTitle')}
          >
            <RotateCcw className="h-2.5 w-2.5" />
            {t('decision.shuffle')}
          </button>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 font-mono text-[11px] font-bold uppercase ${
              flaggedTotal > 0
                ? 'bg-blush text-ink'
                : 'bg-parchment text-ink'
            }`}
          >
            <Flag className="h-3 w-3 text-alert" />
            {flaggedTotal} {flaggedTotal === 1 ? t('decision.clue') : t('decision.clues')}
          </span>
          {flaggedTotal > 0 && (
            <button
              type="button"
              onClick={onClearFlags}
              className="rounded-md border border-line bg-white p-1 text-ink hover:bg-parchment"
              title={t('decision.clear')}
              aria-label={t('decision.clear')}
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h2 className="mt-4 font-serif text-2xl font-bold leading-tight text-ink">
        {t('decision.titleA')}
        <em className="italic">{t('decision.titleEm')}</em>
        {t('decision.titleB')}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-700">
        {t('decision.intro')}
      </p>

      {/* Optional Hint Toggle */}
      {quickHint && (
        <div className="mt-3">
          {!showHint ? (
            <button
              type="button"
              onClick={onShowHint}
              className="inline-flex items-center gap-1.5 rounded-md border border-line bg-parchment px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-ink transition hover:bg-brand-300"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>{t('decision.needHint')}</span>
            </button>
          ) : (
            <div className="animate-slide-up flex items-start gap-2 rounded-2xl border-2 border-line bg-brand-300 p-3 text-xs leading-relaxed text-ink">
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
          onClick={(e) => {
            pulse(e.currentTarget);
            onVerdict(true);
          }}
          className="brutal-btn flex w-full items-center justify-center gap-2 btn-danger px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider "
        >
          <ShieldAlert className="h-4 w-4" />
          <span>{t('decision.reportScam')}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            pulse(e.currentTarget);
            onVerdict(false);
          }}
          className="brutal-btn flex w-full items-center justify-center gap-2 btn-primary px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider "
        >
          <ShieldCheck className="h-4 w-4" />
          <span>{t('decision.looksSafe')}</span>
        </button>
      </div>

      {/* Dashed Editorial Quick Checks */}
      <div className="mt-5 border-2 border-dashed border-line/40 bg-parchment p-3.5">
        <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
          {t('decision.quickChecks')}
        </p>
        <ul className="mt-2 space-y-2 text-xs text-ink">
          <li className="flex items-center gap-2">
            <UserCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{t('decision.q1')}</span>
          </li>
          <li className="flex items-center gap-2">
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span>{t('decision.q2')}</span>
          </li>
          <li className="flex items-center gap-2">
            <Eye className="h-3.5 w-3.5 shrink-0" />
            <span>{t('decision.q3')}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
