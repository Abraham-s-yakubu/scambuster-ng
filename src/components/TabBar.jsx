import React from 'react';
import { GraduationCap, ScanSearch, LifeBuoy, UserRound } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { pulse } from '../utils/motion';

/**
 * Main navigation: Learn and You are screens; Check and Help open the helper
 * tools. Phones get a bar at the bottom (thumb reach); large screens get the
 * same tabs in the header.
 */
export default function TabBar({ active, onLearn, onCheck, onHelp, onYou, variant = 'bottom' }) {
  const { t } = useLanguage();
  const tabs = [
    { id: 'learn', label: t('tabs.learn'), Icon: GraduationCap, onClick: onLearn },
    { id: 'check', label: t('tabs.check'), Icon: ScanSearch, onClick: onCheck },
    { id: 'help', label: t('tabs.help'), Icon: LifeBuoy, onClick: onHelp },
    { id: 'you', label: t('tabs.you'), Icon: UserRound, onClick: onYou },
  ];

  if (variant === 'top') {
    return (
      <nav aria-label={t('tabs.label')} className="hidden items-center gap-1 lg:flex">
        {tabs.map(({ id, label, Icon, onClick }) => (
          <button
            key={id}
            type="button"
            onClick={onClick}
            aria-current={active === id ? 'page' : undefined}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 font-mono text-xs font-bold uppercase tracking-wider transition-colors duration-150 ${
              active === id ? 'bg-brand-100 text-brand-800' : 'text-neutral-700 hover:bg-parchment'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label={t('tabs.label')}
      className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white px-2 pt-1 lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {tabs.map(({ id, label, Icon, onClick }) => {
          const on = active === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={(e) => {
                  pulse(e.currentTarget.querySelector('span'));
                  onClick();
                }}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 rounded-xl font-mono text-[11px] font-bold uppercase tracking-wide transition-colors duration-150 ${
                  on ? 'text-brand-700' : 'text-neutral-600'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150 ${
                    on ? 'bg-brand-100' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
