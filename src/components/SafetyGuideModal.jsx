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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-[#111111]/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-guide-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in custom-scrollbar max-h-[92vh] w-full max-w-2xl overflow-x-hidden overflow-y-auto border-2 border-[#111111] bg-white shadow-[6px_6px_0px_#111111] outline-none sm:max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center border-b border-[#111111]/10 bg-[#F4F1EA] py-2 sm:hidden">
          <div className="h-1 w-10 bg-[#111111]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#111111] bg-[#CCFF00] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-[#111111] bg-white text-[#111111] shadow-[2px_2px_0px_#111111]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#111111]/75">
                CITIZEN PLAYBOOK
              </span>
              <h2
                id="safety-guide-title"
                className="font-serif text-lg font-bold text-[#111111] sm:text-xl"
              >
                Nigeria Digital <em className="italic">Safety Guide</em>
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-[#111111] bg-white p-1.5 text-[#111111] shadow-[2px_2px_0px_#111111]"
            aria-label="Close safety guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {/* Emergency Steps */}
          <div className="border-2 border-[#111111] bg-[#FFE4E6] p-4 sm:p-5">
            <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              <AlertTriangle className="h-4 w-4 text-[#FF3B30]" />
              If You Clicked a Bad Link or Sent Money
            </h3>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-[#111111]">
              <li className="flex items-start gap-2.5">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B30]" />
                <span>
                  <strong>Freeze your bank account immediately:</strong> Call your
                  bank’s official 24/7 fraud helpline or freeze your card inside your
                  banking app right away.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B30]" />
                <span>
                  <strong>Lock down WhatsApp & Email:</strong> Turn on{' '}
                  <strong>Two-Step Verification</strong> in WhatsApp (Settings →
                  Account → Two-step verification) and change your email password.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF3B30]" />
                <span>
                  <strong>Report to Nigerian authorities:</strong> Save screenshots and
                  account numbers, then report to <strong>EFCC</strong> (Eagle Eye app /{' '}
                  <span className="font-mono">info@efcc.gov.ng</span>),{' '}
                  <strong>NPF-NCCC</strong>, or <strong>ngCERT</strong> (
                  <span className="font-mono">cert.gov.ng</span>).
                </span>
              </li>
            </ol>
          </div>

          {/* 5 Golden Rules */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
              5 Everyday Habits to Stay Scam-Proof
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#111111]">
              <li className="flex items-start gap-2.5 border-2 border-[#111111] bg-[#F4F1EA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  <strong>Never refund an alert from SMS or WhatsApp:</strong> Open
                  your official bank app yourself and confirm your{' '}
                  <strong>Available Balance</strong> actually increased first.
                </span>
              </li>
              <li className="flex items-start gap-2.5 border-2 border-[#111111] bg-[#F4F1EA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  <strong>Never share 6-digit OTPs or WhatsApp codes:</strong> Even if
                  a close friend texts urgently, call their phone line first.
                </span>
              </li>
              <li className="flex items-start gap-2.5 border-2 border-[#111111] bg-[#F4F1EA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  <strong>Inspect the sender carefully:</strong> Banks never use
                  personal <span className="font-mono">+234 80x</span> lines, and
                  government agencies never operate from{' '}
                  <span className="font-mono">@gmail.com</span>.
                </span>
              </li>
              <li className="flex items-start gap-2.5 border-2 border-[#111111] bg-[#F4F1EA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  <strong>HTTPS padlock ≠ safe site:</strong> Scammers get free HTTPS on
                  typosquatted domains like{' '}
                  <span className="font-mono">mircosoft-ng.com</span>. Read every
                  letter.
                </span>
              </li>
              <li className="flex items-start gap-2.5 border-2 border-[#111111] bg-[#F4F1EA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  <strong>Real grants & jobs charge zero upfront fees:</strong> Walk
                  away from any “processing fee” or “forward to 5 groups” trap.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="safe-bottom flex justify-end border-t-2 border-[#111111] bg-[#F4F1EA] px-4 pt-3.5 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="brutal-btn w-full bg-[#CCFF00] px-5 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#111111] sm:w-auto sm:py-2.5"
          >
            Got It · Back to Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
