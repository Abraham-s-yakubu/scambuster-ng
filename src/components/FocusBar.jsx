import React from 'react';
import { MessageCircle, Smartphone, Mail, Sparkles } from 'lucide-react';
import scenariosData from '../data/scenarios.json';
import { PRACTICE_MODES, DEFAULT_ROUND_SIZE } from '../utils/deck';
import { useLanguage } from '../i18n/LanguageContext';

/** Row of practice-mode pills ("Focus: #Random Mix #WhatsApp ..."). */
export default function FocusBar({ practiceMode, onSelectMode }) {
  const { t } = useLanguage();
  return (
    <div className="mb-4 flex items-center gap-2.5 border-2 border-ink bg-white px-3 py-2 shadow-brutal-3 sm:mb-6 sm:px-4 sm:py-2.5">
      <span className="hidden shrink-0 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600 sm:inline">
        {t('focus.label')}
      </span>
      <div className="no-scrollbar flex flex-1 snap-x items-center gap-2 overflow-x-auto md:flex-wrap">
        {PRACTICE_MODES.map((mode) => {
          const active = practiceMode === mode.id;
          const modeCount =
            mode.id === 'all'
              ? DEFAULT_ROUND_SIZE
              : scenariosData.filter(mode.filter).length;
          const ModeIcon =
            mode.id === 'whatsapp'
              ? MessageCircle
              : mode.id === 'sms_voice'
              ? Smartphone
              : mode.id === 'email_portal'
              ? Mail
              : Sparkles;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onSelectMode(mode.id)}
              className={`inline-flex shrink-0 snap-start items-center gap-1.5 border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all active:translate-x-[1px] active:translate-y-[1px] ${
                active
                  ? 'bg-acid text-ink shadow-brutal-2'
                  : 'bg-parchment text-ink hover:bg-white'
              }`}
            >
              <ModeIcon className="h-3.5 w-3.5" />
              <span>#{mode.label}</span>
              <span
                className={`border border-ink px-1 text-[11px] ${
                  active ? 'bg-white text-ink' : 'bg-white text-ink'
                }`}
              >
                {modeCount}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
