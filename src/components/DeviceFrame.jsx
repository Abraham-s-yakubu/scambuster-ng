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
      ? 'bg-brand-300 text-ink'
      : scenario.difficulty === 'Medium'
      ? 'bg-white text-ink'
      : 'bg-ink text-brand-300';

  return (
    <section key={scenario.id} className="animate-stage-in flex flex-col">
      {/* Context row */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 sm:mb-3.5">
        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-700">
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
            <span className="inline-flex items-center gap-1 rounded-2xl border-2 border-line bg-blush px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-soft-2">
              <RotateCcw className="h-3 w-3" />
              {t('case.revisit')}
            </span>
          )}
          <span
            className={`rounded-full border border-line px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider ${difficultyTone}`}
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
