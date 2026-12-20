import React from 'react';
import { ScanSearch, LifeBuoy, Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** Slim strip under the navbar with the helper tools and the language switch. */
export default function ToolsBar({ onOpenChecker, onOpenHelp }) {
  const { lang, setLang, t } = useLanguage();
  const partialNote = t('tools.partial');

  return (
    <div className="border-b-2 border-ink bg-parchment">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_1fr_auto] items-stretch gap-2 px-3.5 py-2 sm:flex sm:flex-wrap sm:items-center sm:px-6">
        <button
          type="button"
          onClick={onOpenChecker}
          className="brutal-btn inline-flex items-center justify-center gap-1.5 bg-white px-2 py-1.5 text-center font-mono text-[11px] font-bold uppercase leading-tight text-ink sm:px-2.5"
        >
          <ScanSearch className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
          {t('tools.check')}
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="brutal-btn inline-flex items-center justify-center gap-1.5 bg-alert px-2 py-1.5 text-center font-mono text-[11px] font-bold uppercase leading-tight text-white sm:px-2.5"
        >
          <LifeBuoy className="hidden h-3.5 w-3.5 shrink-0 sm:block" />
          {t('tools.help')}
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'pcm' : 'en')}
          aria-label={t('tools.langAria')}
          className="brutal-btn inline-flex items-center justify-center gap-1.5 bg-white px-2 py-1.5 font-mono text-[11px] font-bold uppercase text-ink sm:ml-auto sm:px-2.5"
        >
          <Languages className="h-3.5 w-3.5 shrink-0" />
          {t('tools.langTo')}
        </button>
        {partialNote && (
          <p className="col-span-3 w-full font-mono text-[11px] text-neutral-600">{partialNote}</p>
        )}
      </div>
    </div>
  );
}
