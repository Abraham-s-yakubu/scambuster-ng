import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** The only chrome during a round: a way out and how far along you are. */
export default function RoundBar({ label, currentIndex, total, completedCount, onLeave }) {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 sm:px-6">
        <button
          type="button"
          onClick={onLeave}
          aria-label={t('round.leave')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink transition-colors duration-150 hover:bg-parchment"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            {label}
          </p>
          <div
            className="mt-1 flex gap-1"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={completedCount}
            aria-label={t('round.progress', { n: currentIndex + 1, total })}
          >
            {Array.from({ length: total }, (_, i) => (
              <span
                key={i}
                className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                  i < completedCount ? 'bg-brand-600' : i === currentIndex ? 'bg-brand-300' : 'bg-brand-100'
                }`}
              />
            ))}
          </div>
        </div>
        <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-ink">
          {Math.min(currentIndex + 1, total)}/{total}
        </span>
      </div>
    </header>
  );
}
