import React from 'react';
import {
  Flag,
  Lightbulb,
  X,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { pulse } from '../utils/motion';
import SwapIcon from './SwapIcon';

/** Sticky thumb-zone action bar shown on small screens. */
export default function MobileActionBar({
  flaggedTotal,
  showHint,
  quickHint,
  onToggleHint,
  onVerdict,
}) {
  const { t } = useLanguage();
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t-2 border-line bg-white px-3.5 pt-2.5 lg:hidden">
      <div className="mx-auto max-w-lg">
        {/* Hint, and how many clues are marked */}
        <div className="mb-2 flex min-h-[28px] items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
          <span className="inline-flex items-center gap-1 text-neutral-700">
            {flaggedTotal > 0 && (
              <>
                <Flag className="h-3 w-3 text-alert" />
                {t('round.marked', { n: flaggedTotal })}
              </>
            )}
          </span>
          {quickHint && (
            <button
              type="button"
              onClick={onToggleHint}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-3 ${
                showHint ? 'bg-brand-200 text-ink' : 'bg-parchment text-ink'
              }`}
            >
              <SwapIcon icon={showHint ? X : Lightbulb} className="h-3.5 w-3.5" />
              <span>{showHint ? t('decision.hide') : t('decision.hint')}</span>
            </button>
          )}
        </div>

        {/* Side-by-side thumb buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              pulse(e.currentTarget);
              onVerdict(true);
            }}
            className="brutal-btn flex min-h-[48px] items-center justify-center gap-1.5 btn-danger px-3 py-2.5 font-mono text-xs font-bold uppercase "
          >
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{t('decision.reportScamShort')}</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              pulse(e.currentTarget);
              onVerdict(false);
            }}
            className="brutal-btn flex min-h-[48px] items-center justify-center gap-1.5 btn-primary px-3 py-2.5 font-mono text-xs font-bold uppercase "
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{t('decision.looksSafeShort')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
