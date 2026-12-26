import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Flag,
  Link2,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  X,
  Code2,
  ScanSearch,
  LifeBuoy,
  AlertTriangle,
} from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';
import { useLanguage } from '../i18n/LanguageContext';

const getSteps = (t) => [
  {
    badge: t('tut.s1.badge'),
    title: t('tut.s1.title'),
    description: t('tut.s1.desc'),
    icon: Smartphone,
    demoCard: (
      <div className="rounded-2xl border-2 border-line bg-parchment p-3.5 text-xs text-ink">
        <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-neutral-600">
          <span>+234 802 000 5678</span>
          <span className="rounded-md border border-line bg-brand-300 px-1.5 py-0.5 text-ink">
            SANDBOX
          </span>
        </div>
        <p className="mt-2 leading-relaxed">
          “Dear subscriber, your line will be blocked today unless you re-register. Tap here…”
        </p>
      </div>
    ),
  },
  {
    badge: t('tut.s2.badge'),
    title: t('tut.s2.title'),
    description: t('tut.s2.desc'),
    icon: Flag,
    demoCard: (
      <div className="space-y-2 rounded-2xl border-2 border-line bg-parchment p-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 leading-relaxed text-ink">
          <span>Your line will be</span>
          <span className="inline-flex items-center gap-1 rounded-md border border-line bg-blush px-1.5 py-0.5 font-bold text-ink">
            blocked today
            <Flag className="h-3 w-3 text-alert" />
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 overflow-hidden rounded-2xl border-2 border-line bg-ink px-3 py-2 font-mono text-[11px] text-brand-300">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 break-all">
            Real URL: http://sim-reregister-ng.xyz/login
          </span>
        </div>
      </div>
    ),
  },
  {
    badge: t('tut.s3.badge'),
    title: t('tut.s3.title'),
    description: t('tut.s3.desc'),
    icon: ShieldCheck,
    demoCard: (
      <div className="space-y-2.5 rounded-2xl border-2 border-line bg-parchment p-3.5 text-xs">
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px] font-bold uppercase">
          <div className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-alert px-2.5 py-2 text-white">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>{t('decision.reportScamShort')}</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-brand-300 px-2.5 py-2 text-ink">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t('decision.looksSafeShort')}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-600">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-ink" />
          <span>{t('tut.s3.tip')}</span>
        </div>
      </div>
    ),
  },
  {
    badge: t('tut.s4.badge'),
    title: t('tut.s4.title'),
    description: t('tut.s4.desc'),
    icon: ScanSearch,
    demoCard: (
      <div className="space-y-2 rounded-2xl border-2 border-line bg-parchment p-3.5 text-xs text-ink">
        <p className="rounded-2xl border-2 border-line bg-white p-2.5 leading-relaxed text-neutral-700">
          “Your account will be blocked. Send your OTP at http://gtbank-secure.xyz …”
        </p>
        <div className="flex items-start gap-2 rounded-2xl border-2 border-line bg-alert p-2.5 font-bold text-white">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{t('check.level.high.title')}</span>
        </div>
        <ul className="space-y-1.5 font-mono text-[11px]">
          {['ask_secret', 'link'].map((id) => (
            <li key={id} className="flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1">
              <AlertTriangle className="h-3 w-3 shrink-0 text-alert" />
              <span>{t(`check.rule.${id}.label`)}</span>
            </li>
          ))}
        </ul>
      </div>
    ),
  },
  {
    badge: t('tut.s5.badge'),
    title: t('tut.s5.title'),
    description: t('tut.s5.desc'),
    icon: LifeBuoy,
    demoCard: (
      <div className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-line bg-parchment p-3.5 font-mono text-[11px] font-bold uppercase leading-tight">
        <div className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-white px-2 py-2 text-center text-ink">
          <ScanSearch className="h-3.5 w-3.5 shrink-0" />
          <span>{t('tools.check')}</span>
        </div>
        <div className="flex items-center justify-center gap-1.5 rounded-2xl border-2 border-line bg-alert px-2 py-2 text-center text-white">
          <LifeBuoy className="h-3.5 w-3.5 shrink-0" />
          <span>{t('tools.help')}</span>
        </div>
      </div>
    ),
  },
];

export default function WelcomeTutorialModal({ onClose }) {
  const { t } = useLanguage();
  const STEPS = getSteps(t);
  const [stepIndex, setStepIndex] = useState(0);
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const current = STEPS[stepIndex];
  const StepIcon = current.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in modal-panel custom-scrollbar w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-2xl border-2 border-line bg-white shadow-soft-6 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center border-b border-line/10 bg-parchment py-2 sm:hidden">
          <div className="h-1 w-10 bg-ink" />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-line bg-brand-100 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-2xl border-2 border-line bg-white text-ink shadow-soft-2">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-serif text-base font-bold text-ink">
              Welcome to ScamBuster <em className="italic">NG</em>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-2 border-line bg-white p-1 text-ink shadow-soft-2"
            aria-label={t('tut.skipAria')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Body */}
        <div key={stepIndex} className="animate-stage-in space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-brand-300 text-ink shadow-soft-2">
              <StepIcon className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-neutral-600">
                {current.badge}
              </span>
              <h2
                id="tutorial-modal-title"
                className="font-serif text-lg font-bold text-ink sm:text-xl"
              >
                {current.title}
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink/85">
            {current.description}
          </p>

          {current.demoCard}

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {STEPS.map((s, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`h-2.5 rounded-md border border-line transition-all ${
                  idx === stepIndex
                    ? 'w-7 bg-brand-300'
                    : 'w-2.5 bg-parchment hover:bg-neutral-200'
                }`}
                aria-label={t('tut.goTo', { n: idx + 1 })}
              />
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="safe-bottom sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t-2 border-line bg-parchment px-4 pt-3.5 sm:px-6 sm:py-4">
          {isFirst ? (
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-2 font-mono text-xs font-bold uppercase text-neutral-600 underline hover:text-ink"
            >
              {t('tut.skip')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev - 1)}
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 font-mono text-xs font-bold uppercase text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('tut.back')}
            </button>
          )}

          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn inline-flex items-center gap-2 btn-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider "
            >
              <span>{t('tut.start')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev + 1)}
              className="brutal-btn inline-flex items-center gap-2 btn-primary px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider "
            >
              <span>{t('tut.next')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
