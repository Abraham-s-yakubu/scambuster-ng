import React from 'react';
import { Smartphone, Laptop, RotateCcw } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import MobileSimulator from './MobileSimulator';
import PCSimulator from './PCSimulator';

export default function DeviceFrame({
  scenario,
  flaggedParts,
  onTogglePart,
  senderFlagged,
  onToggleSender,
  isRevisit = false,
}) {
  const { t } = useLanguage();
  const isMobile = scenario.deviceType === 'mobile';

  const difficultyTone =
    scenario.difficulty === 'Easy'
      ? 'bg-acid text-ink'
      : scenario.difficulty === 'Medium'
      ? 'bg-white text-ink'
      : 'bg-ink text-acid';

  return (
    <section key={scenario.id} className="animate-stage-in flex flex-col">
      {/* Brutalist Context Tag Row */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 sm:mb-3.5">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-700 sm:border-2 sm:border-ink sm:bg-white sm:px-3 sm:py-1 sm:text-ink sm:shadow-brutal-2">
          {isMobile ? (
            <Smartphone className="h-3.5 w-3.5" />
          ) : (
            <Laptop className="h-3.5 w-3.5" />
          )}
          <span>
            {isMobile ? 'Mobile' : 'Desktop'} · {scenario.platform}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isRevisit && (
            <span className="inline-flex items-center gap-1 border-2 border-ink bg-blush px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-brutal-2">
              <RotateCcw className="h-3 w-3" />
              {t('case.revisit')}
            </span>
          )}
          <span
            className={`border-2 border-ink px-2 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider sm:px-2.5 sm:py-1 sm:shadow-brutal-2 ${difficultyTone}`}
          >
            {scenario.difficulty}
          </span>
        </div>
      </div>

      {/* Dynamic Device Frame */}
      {isMobile ? (
        <MobileSimulator
          scenario={scenario}
          flaggedParts={flaggedParts}
          onTogglePart={onTogglePart}
          senderFlagged={senderFlagged}
          onToggleSender={onToggleSender}
        />
      ) : (
        <PCSimulator
          scenario={scenario}
          flaggedParts={flaggedParts}
          onTogglePart={onTogglePart}
          senderFlagged={senderFlagged}
          onToggleSender={onToggleSender}
        />
      )}
    </section>
  );
}
