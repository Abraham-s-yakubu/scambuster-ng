import React from 'react';
import { Smartphone, Laptop } from 'lucide-react';
import MobileSimulator from './MobileSimulator';
import PCSimulator from './PCSimulator';

export default function DeviceFrame({
  scenario,
  flaggedParts,
  onTogglePart,
  senderFlagged,
  onToggleSender,
}) {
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
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 border-2 border-ink bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-brutal-2">
          {isMobile ? (
            <Smartphone className="h-3.5 w-3.5" />
          ) : (
            <Laptop className="h-3.5 w-3.5" />
          )}
          <span>
            {isMobile ? 'Mobile' : 'Desktop'} · {scenario.platform}
          </span>
        </div>

        <span
          className={`border-2 border-ink px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-brutal-2 ${difficultyTone}`}
        >
          {scenario.difficulty}
        </span>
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
