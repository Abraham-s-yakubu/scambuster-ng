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
} from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';

const STEPS = [
  {
    badge: '01 / SAFE SANDBOX',
    title: 'Inspect realistic messages & calls',
    description:
      'You will see real-world Nigerian SMS, WhatsApp chats, emails, web portals, and bank fraud calls. Everything runs inside a safe simulator—nothing can charge you or open real scam sites.',
    icon: Smartphone,
    demoCard: (
      <div className="border-2 border-ink bg-parchment p-3.5 text-xs text-ink">
        <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-neutral-600">
          <span>+234 802 000 5678</span>
          <span className="border border-ink bg-acid px-1.5 py-0.5 text-ink">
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
    badge: '02 / SPOT CLUES',
    title: 'Tap suspicious text, senders, or links',
    description:
      'Spot something fishy? Tap any suspicious phrase or the sender name/number inside the screen to mark it as a clue for bonus Trust points. Tap a link to see where it truly leads, then use the small flag beside it to mark it. Wrong flags cancel out correct ones.',
    icon: Flag,
    demoCard: (
      <div className="space-y-2 border-2 border-ink bg-parchment p-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 leading-relaxed text-ink">
          <span>Your line will be</span>
          <span className="inline-flex items-center gap-1 border border-ink bg-blush px-1.5 py-0.5 font-bold text-ink">
            blocked today
            <Flag className="h-3 w-3 text-alert" />
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 overflow-hidden border-2 border-ink bg-ink px-3 py-2 font-mono text-[11px] text-acid">
          <Link2 className="h-3.5 w-3.5 shrink-0" />
          <span className="min-w-0 flex-1 break-all">
            Real URL: http://sim-reregister-ng.xyz/login
          </span>
        </div>
      </div>
    ),
  },
  {
    badge: '03 / MAKE YOUR CALL',
    title: 'Report Scam or Looks Safe',
    description:
      'Not every message is a trap—some are genuine bank or delivery alerts! Make your call to read a plain-English breakdown, or toggle Dev Mode anytime to inspect technical forensics.',
    icon: ShieldCheck,
    demoCard: (
      <div className="space-y-2.5 border-2 border-ink bg-parchment p-3.5 text-xs">
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px] font-bold uppercase">
          <div className="flex items-center justify-center gap-1.5 border-2 border-ink bg-alert px-2.5 py-2 text-white">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Report Scam</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 border-2 border-ink bg-acid px-2.5 py-2 text-ink">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Looks Safe</span>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-600">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-ink" />
          <span>Tip: Need a nudge? Tap “HINT” anytime before deciding.</span>
        </div>
      </div>
    ),
  },
];

export default function WelcomeTutorialModal({ onClose }) {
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
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in custom-scrollbar max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto border-2 border-ink bg-white shadow-brutal-6 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle */}
        <div className="flex justify-center border-b border-ink/10 bg-parchment py-2 sm:hidden">
          <div className="h-1 w-10 bg-ink" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-ink bg-acid px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center border-2 border-ink bg-white text-ink shadow-brutal-2">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-serif text-base font-bold text-ink">
              Welcome to ScamBuster <em className="italic">NG</em>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-ink bg-white p-1 text-ink shadow-brutal-2"
            aria-label="Skip tutorial"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Body */}
        <div key={stepIndex} className="animate-stage-in space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-ink bg-acid text-ink shadow-brutal-2">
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
                key={s.badge}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`h-2.5 border border-ink transition-all ${
                  idx === stepIndex
                    ? 'w-7 bg-acid'
                    : 'w-2.5 bg-parchment hover:bg-neutral-200'
                }`}
                aria-label={`Go to tutorial step ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="safe-bottom flex items-center justify-between gap-3 border-t-2 border-ink bg-parchment px-4 pt-3.5 sm:px-6 sm:py-4">
          {isFirst ? (
            <button
              type="button"
              onClick={onClose}
              className="px-2 py-2 font-mono text-xs font-bold uppercase text-neutral-600 underline hover:text-ink"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev - 1)}
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-4 py-2 font-mono text-xs font-bold uppercase text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}

          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="brutal-btn inline-flex items-center gap-2 bg-acid px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
            >
              <span>Start Training</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => prev + 1)}
              className="brutal-btn inline-flex items-center gap-2 bg-acid px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-ink"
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
