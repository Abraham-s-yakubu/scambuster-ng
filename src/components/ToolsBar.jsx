import React from 'react';
import { ScanSearch, LifeBuoy, Languages } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** Slim strip under the navbar with the helper tools and the language switch. */
export default function ToolsBar({ onOpenChecker, onOpenHelp }) {
  const { lang, setLang, t } = useLanguage();
  const partialNote = t('tools.partial');

  return (
    <div className="border-b-2 border-ink bg-parchment">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-3.5 py-2 sm:px-6">
        <button
          type="button"
          onClick={onOpenChecker}
          className="brutal-btn inline-flex items-center gap-1.5 bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-ink"
        >
          <ScanSearch className="h-3.5 w-3.5" />
          {t('tools.check')}
        </button>
        <button
          type="button"
          onClick={onOpenHelp}
          className="brutal-btn inline-flex items-center gap-1.5 bg-alert px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-white"
        >
          <LifeBuoy className="h-3.5 w-3.5" />
          {t('tools.help')}
        </button>
        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'pcm' : 'en')}
          aria-label={t('tools.langAria')}
          className="brutal-btn ml-auto inline-flex items-center gap-1.5 bg-white px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase text-ink"
        >
          <Languages className="h-3.5 w-3.5" />
          {t('tools.langTo')}
        </button>
        {partialNote && (
          <p className="w-full font-mono text-[11px] text-neutral-600">{partialNote}</p>
        )}
      </div>
    </div>
  );
}
