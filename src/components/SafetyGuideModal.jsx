import React, { useEffect } from 'react';
import {
  X,
  ShieldCheck,
  PhoneCall,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Building2,
} from 'lucide-react';

export default function SafetyGuideModal({ onClose }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-guide-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-in custom-scrollbar max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-emerald-100 bg-emerald-50/70 px-6 py-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0E7C5B] text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2
                id="safety-guide-title"
                className="font-display text-lg font-extrabold text-slate-900 sm:text-xl"
              >
                Nigeria Digital Safety Guide
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Practical steps to protect yourself, your family, and your bank account
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-900"
            aria-label="Close safety guide"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Emergency Steps */}
          <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 sm:p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-rose-900">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              If you already clicked a bad link or sent money:
            </h3>
            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li className="flex items-start gap-2.5">
                <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  <strong className="text-slate-900">Freeze your bank account immediately:</strong>{' '}
                  Call your bank’s official 24/7 fraud line (in your banking app or on
                  the back of your ATM card) or freeze your card inside your mobile
                  banking app right away.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  <strong className="text-slate-900">Lock down WhatsApp & Email:</strong>{' '}
                  Turn on <strong>Two-Step Verification</strong> in WhatsApp (Settings →
                  Account → Two-step verification) so scammers cannot steal your account
                  even with an SMS code, and change your email password immediately.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  <strong className="text-slate-900">Report to Nigerian authorities:</strong>{' '}
                  Document screenshots, account numbers, and phone numbers, then report
                  to the <strong>EFCC</strong> (Eagle Eye app /{' '}
                  <span className="font-mono">info@efcc.gov.ng</span>), the{' '}
                  <strong>NPF National Cybercrime Centre (NPF-NCCC)</strong>, or{' '}
                  <strong>ngCERT</strong> (<span className="font-mono">cert.gov.ng</span>).
                </span>
              </li>
            </ol>
          </div>

          {/* 5 Golden Rules */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              5 Everyday Habits to Stay Scam-Proof
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                <span>
                  <strong className="text-slate-900">Never refund an alert from SMS or WhatsApp:</strong>{' '}
                  Always open your official banking app yourself and verify your{' '}
                  <strong>Available Balance</strong> increased before returning any money.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                <span>
                  <strong className="text-slate-900">Never share 6-digit OTPs or WhatsApp codes:</strong>{' '}
                  Even if a close friend texts asking for urgent cash or a verification code,
                  place a direct voice call first.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                <span>
                  <strong className="text-slate-900">Inspect the sender carefully:</strong>{' '}
                  Nigerian banks never send official alerts from personal{' '}
                  <span className="font-mono">+234 80x</span> lines, and government agencies
                  do not operate from <span className="font-mono">@gmail.com</span>.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                <span>
                  <strong className="text-slate-900">HTTPS padlock does not guarantee safety:</strong>{' '}
                  Scammers use free HTTPS certificates on lookalike sites like{' '}
                  <span className="font-mono">mircosoft-ng.com</span>. Always check the exact
                  domain spelling before entering a password.
                </span>
              </li>
              <li className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-[#FAFAFA] p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0E7C5B]" />
                <span>
                  <strong className="text-slate-900">Real grants & jobs don’t charge upfront fees:</strong>{' '}
                  Any message asking for a “processing fee”, “VIP upgrade deposit”, or
                  “forward to 5 WhatsApp groups” is a trap.
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="safe-bottom flex justify-end border-t border-slate-100 bg-slate-50/70 px-6 pt-3.5 sm:py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#0E7C5B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0B664B] active:scale-[0.98] sm:w-auto sm:py-2.5"
          >
            Got It, Back to Simulator
          </button>
        </div>
      </div>
    </div>
  );
}
