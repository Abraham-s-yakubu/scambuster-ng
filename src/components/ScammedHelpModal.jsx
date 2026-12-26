import React, { useState } from 'react';
import { LifeBuoy, Check, Mail, Phone, ExternalLink, ScanSearch } from 'lucide-react';
import ModalShell from './ModalShell';
import { REPORTING_CHANNELS, VERIFIED_ON } from '../data/reportingChannels';
import { useLanguage } from '../i18n/LanguageContext';

const STEP_IDS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
const CHANNEL_ICON = { email: Mail, phone: Phone, link: ExternalLink };

export default function ScammedHelpModal({ onClose, onOpenChecker }) {
  const { t } = useLanguage();
  // Progress is deliberately not stored: this screen is for a stressful moment
  // and shouldn't leave a record of a person's scam on a shared phone.
  const [done, setDone] = useState([]);

  const toggle = (id) =>
    setDone((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <ModalShell
      titleId="scammed-title"
      eyebrow={t('help.eyebrow')}
      title={t('help.title')}
      icon={LifeBuoy}
      headerClass="bg-blush"
      onClose={onClose}
    >
      <div className="space-y-5 p-4 sm:p-6">
        <p className="text-sm leading-relaxed text-neutral-700">{t('help.intro')}</p>
        <p className="font-mono text-[11px] font-bold uppercase text-ink">
          {t('help.progress', { done: done.length, total: STEP_IDS.length })}
        </p>

        <ol className="space-y-2.5">
          {STEP_IDS.map((id, idx) => {
            const checked = done.includes(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => toggle(id)}
                  className={`flex w-full items-start gap-3 rounded-2xl border-2 border-line p-3 text-left transition ${
                    checked ? 'bg-brand-200' : 'bg-white hover:bg-parchment'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-2xl border-2 border-line font-mono text-xs font-bold ${
                      checked ? 'bg-ink text-brand-300' : 'bg-white text-ink'
                    }`}
                  >
                    {checked ? <Check className="h-4 w-4" /> : idx + 1}
                  </span>
                  <span>
                    <span className="block font-serif text-base font-bold text-ink">
                      {t(`help.${id}.title`)}
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-neutral-700">
                      {t(`help.${id}.body`)}
                    </span>
                  </span>
                </button>

                {id === 's6' && (
                  <div className="mt-2.5 space-y-2 border-2 border-dashed border-line/40 bg-parchment p-3">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                      {t('help.channels')}
                    </h3>
                    {REPORTING_CHANNELS.map((c) => {
                      const ActionIcon = c.action ? CHANNEL_ICON[c.action.type] : null;
                      return (
                        <div key={c.id} className="rounded-2xl border-2 border-line bg-white p-3">
                          <p className="font-bold text-ink">{t(`help.ch.${c.id}.name`)}</p>
                          <p className="mt-1 text-sm leading-relaxed text-neutral-700">
                            {t(`help.ch.${c.id}.desc`)}
                          </p>
                          {c.action && (
                            <a
                              href={c.action.href}
                              target={c.action.type === 'link' ? '_blank' : undefined}
                              rel={c.action.type === 'link' ? 'noopener noreferrer' : undefined}
                              className="brutal-btn mt-2 inline-flex items-center gap-1.5 btn-primary px-3 py-1.5 font-mono text-[11px] font-bold "
                            >
                              <ActionIcon className="h-3.5 w-3.5" />
                              {c.action.value}
                            </a>
                          )}
                        </div>
                      );
                    })}
                    <p className="font-mono text-[11px] text-neutral-600">
                      {t('help.verified', { date: VERIFIED_ON })}
                    </p>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {onOpenChecker && (
          <button
            type="button"
            onClick={onOpenChecker}
            className="brutal-btn inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            <ScanSearch className="h-4 w-4" />
            {t('help.checkCta')}
          </button>
        )}
      </div>
    </ModalShell>
  );
}
