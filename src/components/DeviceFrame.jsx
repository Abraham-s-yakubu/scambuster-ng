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

  return (
    <section key={scenario.id} className="animate-stage-in flex flex-col">
      {/* Subtle Context Header */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
          {isMobile ? (
            <Smartphone className="h-3.5 w-3.5 text-[#0E7C5B]" />
          ) : (
            <Laptop className="h-3.5 w-3.5 text-[#0E7C5B]" />
          )}
          <span>
            {isMobile ? 'Mobile Screen' : 'Desktop Browser'} · {scenario.platform}
          </span>
        </div>

        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            scenario.difficulty === 'Easy'
              ? 'bg-emerald-100/80 text-emerald-800'
              : scenario.difficulty === 'Medium'
              ? 'bg-amber-100/80 text-amber-800'
              : 'bg-rose-100/80 text-rose-800'
          }`}
        >
          {scenario.difficulty} level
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
