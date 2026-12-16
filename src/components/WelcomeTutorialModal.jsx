import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';

const STEPS = [
  {
    badge: 'Step 1 of 3 · Safe Practice',
    title: 'Inspect realistic messages & calls',
    description:
      'You will see real-world Nigerian SMS, WhatsApp chats, emails, web portals, and bank fraud calls. Everything runs inside a safe simulator—nothing can charge you or open real scam sites.',
    icon: Smartphone,
    accentBg: 'bg-emerald-50 text-[#0E7C5B]',
    demoCard: (
      <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3.5 text-xs text-slate-700">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
          <span>Example · +234 803 111 2222</span>
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-slate-500 ring-1 ring-slate-200">
            Safe Sandbox
          </span>
        </div>
        <p className="mt-2 leading-relaxed text-slate-800">
          “Dear customer, your account will be suspended in 2 hours. Tap here to verify…”
        </p>
      </div>
    ),
  },
  {
    badge: 'Step 2 of 3 · Spot Red Flags',
    title: 'Tap suspicious text, senders, or links',
    description:
      'Spot something fishy? Tap any suspicious phrase or the sender name/number inside the screen to mark it as a clue for bonus Trust points. Hover or tap links to check where they truly lead.',
    icon: Flag,
    accentBg: 'bg-rose-50 text-rose-600',
    demoCard: (
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 leading-relaxed text-slate-700">
          <span>Your account will be</span>
          <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 font-medium text-rose-900 ring-1 ring-rose-400">
            suspended in 2 hours
            <Flag className="h-3 w-3 text-rose-600" />
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 overflow-hidden rounded-xl bg-slate-900 px-3 py-2 font-mono text-[11px] text-amber-300">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 break-all">
            Real URL: http://opay-nin-update-ng.net/login
          </span>
        </div>
      </div>
    ),
  },
  {
    badge: 'Step 3 of 3 · Decide & Learn',
    title: 'Report Scam or Looks Safe',
    description:
      'Not every message is a trap—some are genuine bank or delivery alerts! Make your call to get a plain-English breakdown, or switch on Analyst / Dev Mode anytime to see technical forensics.',
    icon: ShieldCheck,
    accentBg: 'bg-sky-50 text-sky-700',
    demoCard: (
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-[#FAFAFA] p-3.5 text-xs">
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 font-semibold text-white">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Report Scam</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 font-semibold text-[#0E7C5B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Looks Safe</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-500">
          <Code2 className="h-3.5 w-3.5 text-slate-600" />
          <span>Tip: Need a nudge? Tap “Hint” anytime before deciding.</span>
        </div>
      </div>
    ),
  },
];

export default function WelcomeTutorialModal({ onClose }) {
  const [stepIndex, setStepIndex] = useState(0);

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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-sheet-in custom-scrollbar max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center pt-2.5 sm:hidden">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-4 pb-3.5 pt-3.5 sm:px-6 sm:pb-4 sm:pt-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0E7C5B] text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display text-sm font-extrabold text-slate-900">
              Welcome to ScamBuster NG
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Skip tutorial"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Body */}
        <div key={stepIndex} className="animate-stage-in space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${current.accentBg}`}
            >
              <StepIcon className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0E7C5B]">
                {current.badge}
              </span>
              <h2
                id="tutorial-modal-title"
                className="font-display text-lg font-extrabold text-slate-900 sm:text-xl"
              >
                {current.title}
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {current.description}
          </p>

          {current.demoCard}

          {/* Step Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {STEPS.map((s, idx) => (
              <button
                key={s.badge}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === stepIndex
                    ? 'w-6 bg-[#0E7C5B]'
                    : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
                aria-label={`Go to tutorial step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="safe-bottom flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 pt-3.5 sm:px-6 sm:py-4">
          {isFirst ? (
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-2 text-xs font-semibold text-slate-500 transition hover:text-slate-800"
            >
              Skip Tutorial
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}

          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E7C5B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B664B] active:scale-[0.98]"
            >
              <span>Start Training</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0E7C5B] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B664B] active:scale-[0.98]"
            >
              <span>Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
