import React, { useEffect, useRef } from 'react';
import {
  X,
  ShieldCheck,
  PhoneCall,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';

export default function SafetyGuideModal({ onClose }) {
  const dialogRef = useRef(null);
  useDialogFocus(dialogRef);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-guide-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in modal-panel custom-scrollbar w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-2xl border-2 border-line bg-white shadow-soft-6 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center border-b border-line/10 bg-parchment py-2 sm:hidden">
          <div className="h-1 w-10 bg-ink" />
        </div>

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b-2 border-line bg-brand-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-white text-ink shadow-soft-2">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink/75">
                CITIZEN PLAYBOOK
              </span>
              <h2
                id="safety-guide-title"
                className="font-serif text-lg font-bold text-ink sm:text-xl"
              >
                Nigeria Digital <em className="italic">Safety Guide</em>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-2 border-line bg-white p-1.5 text-ink shadow-soft-2"
            aria-label="Close safety guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {/* Emergency Steps */}
          <div className="rounded-2xl border-2 border-line bg-blush p-4 sm:p-5">
            <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
              <AlertTriangle className="h-4 w-4 text-alert" />
              If You Clicked a Bad Link or Sent Money
            </h3>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink">
              <li className="flex items-start gap-2.5">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
                <span>
                  <strong>Freeze your bank account immediately:</strong> Call your
                  bank’s official 24/7 fraud helpline or freeze your card inside your
                  banking app right away.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
                <span>
                  <strong>Lock down WhatsApp & Email:</strong> Turn on{' '}
                  <strong>Two-Step Verification</strong> in WhatsApp (Settings →
                  Account → Two-step verification) and change your email password.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
                <span>
                  <strong>Report to Nigerian authorities:</strong> Save screenshots and
                  account numbers, then report to <strong>EFCC</strong> (Eagle Eye
                  app), <strong>NPF-NCCC</strong>, or <strong>ngCERT</strong> (
                  <span className="font-mono">cert.gov.ng</span>, Report → Incident →
                  Individual). Tap <strong>Been scammed?</strong> on the home screen
                  for the full steps.
                </span>
              </li>
            </ol>
          </div>

          {/* 5 Golden Rules */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
              5 Everyday Habits to Stay Scam-Proof
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink">
              <li className="flex items-start gap-2.5 rounded-2xl border-2 border-line bg-parchment p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>
                  <strong>Never refund an alert from SMS or WhatsApp:</strong> Open
                  your official bank app yourself and confirm your{' '}
                  <strong>Available Balance</strong> actually increased first.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border-2 border-line bg-parchment p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>
                  <strong>Never share 6-digit OTPs or WhatsApp codes:</strong> Even if
                  a close friend texts urgently, call their phone line first.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border-2 border-line bg-parchment p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>
                  <strong>Inspect the sender carefully:</strong> Banks never use
                  personal <span className="font-mono">+234 80x</span> lines, and
                  government agencies never operate from{' '}
                  <span className="font-mono">@gmail.com</span>.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border-2 border-line bg-parchment p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>
                  <strong>HTTPS padlock ≠ safe site:</strong> Scammers get free HTTPS on
                  typosquatted domains like{' '}
                  <span className="font-mono">mircosoft-ng.com</span>. Read every
                  letter.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-2xl border-2 border-line bg-parchment p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                <span>
                  <strong>Real grants & jobs charge zero upfront fees:</strong> Walk
                  away from any “processing fee” or “forward to 5 groups” trap.
                </span>
              </li>
            </ul>
          </div>

          <p className="mt-4 rounded-2xl border-2 border-line bg-blush p-3 font-mono text-[11px] leading-relaxed text-ink">
            All practice messages are fictional. Brand names are used only to show how
            scammers impersonate them, and phone and account numbers are made up.
          </p>
        </div>

        <div className="safe-bottom sticky bottom-0 z-10 flex justify-end border-t-2 border-line bg-parchment px-4 pt-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="brutal-btn w-full btn-primary px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider  sm:w-auto sm:py-2.5"
          >
            Got It · Back to Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
