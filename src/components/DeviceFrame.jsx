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
      ? 'bg-[#CCFF00] text-[#111111]'
      : scenario.difficulty === 'Medium'
      ? 'bg-white text-[#111111]'
      : 'bg-[#111111] text-[#CCFF00]';

  return (
    <section key={scenario.id} className="animate-stage-in flex flex-col">
      {/* Brutalist Context Tag Row */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 border-2 border-[#111111] bg-white px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#111111] shadow-[2px_2px_0px_#111111]">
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
          className={`border-2 border-[#111111] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider shadow-[2px_2px_0px_#111111] ${difficultyTone}`}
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
