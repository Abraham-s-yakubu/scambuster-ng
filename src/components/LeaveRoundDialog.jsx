import React from 'react';
import { DoorOpen } from 'lucide-react';
import ModalShell from './ModalShell';
import { useLanguage } from '../i18n/LanguageContext';

/** Asks before throwing away a round in progress. */
export default function LeaveRoundDialog({ onStay, onLeave }) {
  const { t } = useLanguage();
  return (
    <ModalShell titleId="leave-title" title={t('round.leaveTitle')} icon={DoorOpen} onClose={onStay}>
      <div className="p-4 sm:p-6">
        <p className="text-sm leading-relaxed text-neutral-700">{t('round.leaveBody')}</p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onStay}
            className="brutal-btn btn-primary min-h-[48px] px-4 font-mono text-xs font-bold uppercase tracking-wider"
          >
            {t('round.stay')}
          </button>
          <button
            type="button"
            onClick={onLeave}
            className="brutal-btn min-h-[48px] bg-white px-4 font-mono text-xs font-bold uppercase tracking-wider text-ink"
          >
            {t('round.leaveYes')}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
