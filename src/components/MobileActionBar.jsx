import React from 'react';
import {
  Flag,
  Eraser,
  RotateCcw,
  Lightbulb,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/** Sticky thumb-zone action bar shown on small screens. */
export default function MobileActionBar({
  flaggedTotal,
  showHint,
  quickHint,
  onToggleHint,
  onClearFlags,
  onShuffle,
  onVerdict,
}) {
  const { t } = useLanguage();
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-white px-3.5 pt-2.5 lg:hidden">
      <div className="mx-auto max-w-lg">
        {/* Micro utility row */}
        <div className="mb-2 flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 ${
                flaggedTotal > 0 ? 'bg-blush' : 'bg-parchment'
              }`}
            >
              <Flag className="h-3 w-3 text-alert" />
              {flaggedTotal} {flaggedTotal === 1 ? t('decision.clue') : t('decision.clues')}
            </span>
            {flaggedTotal > 0 && (
              <button
                type="button"
                onClick={onClearFlags}
                className="rounded-md border border-line bg-white p-1 text-ink"
                aria-label={t('decision.clear')}
              >
                <Eraser className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {quickHint && (
              <button
                type="button"
                onClick={onToggleHint}
                className={`inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 ${
                  showHint ? 'bg-brand-300' : 'bg-parchment'
                }`}
              >
                <Lightbulb className="h-3 w-3" />
                <span>{showHint ? t('decision.hide') : t('decision.hint')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onShuffle}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-parchment px-2 py-0.5"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t('decision.shuffle')}</span>
            </button>
          </div>
        </div>

        {/* Side-by-side thumb buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onVerdict(true)}
            className="brutal-btn flex min-h-[46px] items-center justify-center gap-1.5 btn-danger px-3 py-2.5 font-mono text-xs font-bold uppercase "
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{t('decision.reportScamShort')}</span>
          </button>

          <button
            type="button"
            onClick={() => onVerdict(false)}
            className="brutal-btn flex min-h-[46px] items-center justify-center gap-1.5 btn-primary px-3 py-2.5 font-mono text-xs font-bold uppercase "
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{t('decision.looksSafeShort')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
