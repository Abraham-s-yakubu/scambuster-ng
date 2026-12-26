import React, { useState } from 'react';
import { ScanSearch, ShieldAlert, ShieldCheck, AlertTriangle, LifeBuoy } from 'lucide-react';
import ModalShell from './ModalShell';
import { analyzeMessage, LEVELS } from '../utils/messageCheck';
import { useLanguage } from '../i18n/LanguageContext';
import { analytics } from '../utils/analytics';

const LEVEL_STYLE = {
  [LEVELS.HIGH]: { box: 'bg-alert text-white', Icon: ShieldAlert },
  [LEVELS.MEDIUM]: { box: 'bg-blush text-ink', Icon: AlertTriangle },
  [LEVELS.LOW]: { box: 'bg-parchment text-ink', Icon: AlertTriangle },
  [LEVELS.NONE]: { box: 'bg-brand-300 text-ink', Icon: ShieldCheck },
};

export default function MessageCheckerModal({ onClose, onOpenHelp }) {
  const { t } = useLanguage();
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  const run = () => {
    if (!text.trim()) return;
    const next = analyzeMessage(text);
    setResult(next);
    analytics.track('checker-result', next.level); // the level only, never the text
  };
  const clear = () => {
    setText('');
    setResult(null);
  };
  const useExample = () => {
    const example = t('check.exampleText');
    setText(example);
    setResult(analyzeMessage(example));
  };

  const style = result ? LEVEL_STYLE[result.level] : null;
  const LevelIcon = style?.Icon;

  return (
    <ModalShell
      titleId="checker-title"
      eyebrow={t('check.eyebrow')}
      title={t('check.title')}
      icon={ScanSearch}
      onClose={onClose}
    >
      <div className="space-y-4 p-4 sm:p-6">
        <p className="text-sm leading-relaxed text-neutral-700">{t('check.desc')}</p>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setResult(null);
          }}
          rows={6}
          maxLength={5000}
          placeholder={t('check.placeholder')}
          aria-label={t('check.title')}
          className="w-full resize-y rounded-2xl border-2 border-line bg-parchment p-3 text-sm text-ink focus:bg-white"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={run}
            disabled={!text.trim()}
            className="brutal-btn btn-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider  disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('check.run')}
          </button>
          <button
            type="button"
            onClick={clear}
            className="brutal-btn bg-white px-4 py-2.5 font-mono text-xs font-bold uppercase text-ink"
          >
            {t('check.clear')}
          </button>
          <button
            type="button"
            onClick={useExample}
            className="px-2 py-2.5 font-mono text-[11px] font-bold uppercase text-ink underline underline-offset-2"
          >
            {t('check.example')}
          </button>
        </div>

        <p className="font-mono text-[11px] text-neutral-600">{t('check.privacy')}</p>

        {result && (
          <div className="animate-slide-up space-y-3" aria-live="polite">
            <div className={`flex items-start gap-3 rounded-2xl border-2 border-line p-4 ${style.box}`}>
              <LevelIcon className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-serif text-lg font-bold">
                  {t(`check.level.${result.level}.title`)}
                </p>
                <p className="mt-1 text-sm leading-relaxed">
                  {t(`check.level.${result.level}.body`)}
                </p>
              </div>
            </div>

            {result.findings.length > 0 && (
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  {t('check.found', { n: result.findings.length })}
                </h3>
                <ul className="mt-2 space-y-2">
                  {result.findings.map((f) => (
                    <li key={f.id} className="rounded-2xl border-2 border-line bg-white p-3 text-sm">
                      <p className="font-bold text-ink">{t(`check.rule.${f.id}.label`)}</p>
                      <p className="mt-1 leading-relaxed text-neutral-700">
                        {t(`check.rule.${f.id}.why`)}
                      </p>
                      {f.links ? (
                        <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-[11px] text-ink">
                          {f.links.map((l) => (
                            <li key={`${l.host}-${l.issue}`} className="break-all">
                              {t(`check.link.${l.issue}`, { host: l.host })}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 break-words font-mono text-[11px] text-ink">
                          <span className="text-neutral-600">{t('check.matched')} </span>
                          {f.matches.map((m) => `“${m}”`).join(' · ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-xs leading-relaxed text-neutral-600">{t('check.disclaimer')}</p>

            {onOpenHelp && (
              <div className="flex flex-wrap items-center gap-2.5 border-2 border-dashed border-line/40 bg-parchment p-3">
                <span className="text-sm text-ink">{t('check.sentAlready')}</span>
                <button
                  type="button"
                  onClick={onOpenHelp}
                  className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase text-ink"
                >
                  <LifeBuoy className="h-3.5 w-3.5" />
                  {t('check.openHelp')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </ModalShell>
  );
}
