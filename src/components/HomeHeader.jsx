import React from 'react';
import { ShieldCheck, Flame, Zap } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import TabBar from './TabBar';

/** Top bar for the Learn and You screens: brand, streak, points (and tabs on large screens). */
export default function HomeHeader({ streak, xp, tabs }) {
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft-2">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h1 className="truncate font-serif text-lg font-bold tracking-tight text-ink sm:text-xl">
            ScamBuster <em className="font-semibold italic">NG</em>
          </h1>
        </div>

        <TabBar variant="top" {...tabs} />

        <div className="flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold text-ink">
          <span
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-parchment px-3"
            title={t('learn.streakTitle')}
          >
            <Flame className={`h-4 w-4 ${streak > 0 ? 'text-alert' : 'text-neutral-500'}`} />
            <span className="tabular-nums">{streak}</span>
            <span className="sr-only">{t('learn.streakTitle')}</span>
          </span>
          <span
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-parchment px-3"
            title={t('learn.xpTitle')}
          >
            <Zap className="h-4 w-4 text-brand-600" />
            <span className="tabular-nums">{xp}</span>
            <span className="sr-only">{t('learn.xpTitle')}</span>
          </span>
        </div>
      </div>
    </header>
  );
}
