import React from 'react';
import { BookOpen, HelpCircle, Code2, ChevronRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import Switch from './Switch';
import AppFooter from './AppFooter';

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border-2 border-line bg-white p-3.5">
      <p className="font-serif text-2xl font-bold tabular-nums text-ink">{value}</p>
      <p className="mt-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">{label}</p>
    </div>
  );
}

/** Progress numbers, help links, developer mode and the device settings. */
export default function YouScreen({
  totals,
  xp,
  streak,
  bestScore,
  roundsCompleted,
  analystMode,
  onToggleAnalystMode,
  onOpenSafetyGuide,
  onOpenTutorial,
}) {
  const { t } = useLanguage();
  const links = [
    { id: 'guide', Icon: BookOpen, label: t('you.guide'), onClick: onOpenSafetyGuide },
    { id: 'tour', Icon: HelpCircle, label: t('you.tour'), onClick: onOpenTutorial },
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-6">
      <h2 className="font-serif text-3xl font-bold text-ink">{t('you.title')}</h2>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <Stat label={t('you.lessons')} value={`${totals.done}/${totals.total}`} />
        <Stat label={t('you.stars')} value={`${totals.stars}/${totals.maxStars}`} />
        <Stat label={t('you.points')} value={xp} />
        <Stat label={t('you.streak')} value={streak.count} />
        <Stat label={t('you.best')} value={bestScore > 0 ? `${bestScore}/100` : '–'} />
        <Stat label={t('you.rounds')} value={roundsCompleted} />
      </div>
      <p className="text-xs leading-relaxed text-neutral-600">{t('you.deviceOnly')}</p>

      <section aria-label={t('you.help')} className="overflow-hidden rounded-2xl border-2 border-line bg-white">
        {links.map(({ id, Icon, label, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className="flex min-h-[56px] w-full items-center gap-3 border-b border-line px-4 text-left text-sm font-bold text-ink transition-colors duration-150 hover:bg-parchment"
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight className="h-4 w-4 text-neutral-500" />
          </button>
        ))}
        <div className="flex min-h-[56px] items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-start gap-3">
            <Code2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="text-sm font-bold text-ink">{t('you.dev')}</p>
              <p className="text-xs leading-relaxed text-neutral-600">{t('you.devHint')}</p>
            </div>
          </div>
          <Switch checked={analystMode} label={t('you.dev')} onChange={onToggleAnalystMode} />
        </div>
      </section>

      <AppFooter />
    </div>
  );
}
