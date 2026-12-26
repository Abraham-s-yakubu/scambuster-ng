import React, { useState } from 'react';
import { MessageCircle, Smartphone, Mail, Shuffle, RotateCcw, ChevronDown } from 'lucide-react';
import scenariosData from '../data/scenarios.json';
import { PRACTICE_MODES, REVIEW_MODE, DEFAULT_ROUND_SIZE, FOCUS_ROUND_SIZE } from '../utils/deck';
import { useLanguage } from '../i18n/LanguageContext';

/** Row of practice-mode pills ("Focus: #Random Mix #WhatsApp ..."). */
export default function FocusBar({ practiceMode, onSelectMode, reviewCount = 0 }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const currentLabel =
    practiceMode === REVIEW_MODE.id
      ? t('focus.review')
      : PRACTICE_MODES.find((m) => m.id === practiceMode)?.label ?? '';
  const pick = (id) => {
    setOpen(false);
    onSelectMode(id);
  };
  return (
    <div className="mb-3 flex flex-col items-stretch gap-2 sm:mb-6 sm:flex-row sm:items-center sm:gap-2.5 sm:border-2 sm:border-line sm:bg-white sm:px-4 sm:py-2.5 sm:shadow-soft-3">
      <span className="hidden shrink-0 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600 sm:inline">
        {t('focus.label')}
      </span>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-line bg-white px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-ink sm:hidden"
      >
        <span className="truncate">
          {t('focus.label')} #{currentLabel}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5">
          {reviewCount > 0 && practiceMode !== REVIEW_MODE.id && (
            <span className="rounded-md border border-line bg-blush px-1">{Math.min(reviewCount, FOCUS_ROUND_SIZE)} to review</span>
          )}
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        </span>
      </button>
      <div
        className={`no-scrollbar flex-1 snap-x items-center gap-2 sm:flex sm:overflow-x-auto md:flex-wrap ${
          open ? 'flex flex-wrap' : 'hidden'
        }`}
      >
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
              : Shuffle;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => pick(mode.id)}
              className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-2xl border-2 border-line px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all active:translate-x-[1px] active:translate-y-[1px] ${
                active
                  ? 'bg-brand-600 text-white shadow-soft-2'
                  : 'bg-white text-ink hover:bg-parchment'
              }`}
            >
              <ModeIcon className="h-3.5 w-3.5" />
              <span>#{mode.label}</span>
              <span
                className={`rounded-md border border-line px-1 text-[11px] ${
                  active ? 'bg-white text-ink' : 'bg-white text-ink'
                }`}
              >
                {modeCount}
              </span>
            </button>
          );
        })}
        {reviewCount > 0 && (
          <button
            type="button"
            onClick={() => pick(REVIEW_MODE.id)}
            className={`inline-flex shrink-0 snap-start items-center gap-1.5 rounded-2xl border-2 border-line px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-all active:translate-x-[1px] active:translate-y-[1px] ${
              practiceMode === REVIEW_MODE.id
                ? 'bg-brand-600 text-white shadow-soft-2'
                : 'bg-blush text-ink hover:bg-white'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('focus.review')}</span>
            <span className="rounded-md border border-line bg-white px-1 text-[11px] text-ink">
              {Math.min(reviewCount, FOCUS_ROUND_SIZE)}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
