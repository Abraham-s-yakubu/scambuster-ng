import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import useDialogFocus from '../hooks/useDialogFocus';
import { useLanguage } from '../i18n/LanguageContext';

/** Shared dialog frame: backdrop, Escape to close, focus trap, header with close button. */
export default function ModalShell({
  titleId,
  eyebrow,
  title,
  icon: Icon,
  headerClass = 'bg-brand-100',
  onClose,
  children,
}) {
  const { t } = useLanguage();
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
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="animate-sheet-in modal-panel custom-scrollbar w-full max-w-2xl overflow-x-hidden overflow-y-auto rounded-2xl border-2 border-line bg-white shadow-soft-6 outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center border-b border-line/10 bg-parchment py-2 sm:hidden">
          <div className="h-1 w-10 bg-ink" />
        </div>

        <div
          className={`sticky top-0 z-10 flex items-start justify-between gap-4 border-b-2 border-line px-4 py-4 sm:px-6 sm:py-5 ${headerClass}`}
        >
          <div className="flex items-start gap-3">
            {Icon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-line bg-white text-ink shadow-soft-2">
                <Icon className="h-5 w-5" />
              </div>
            )}
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink/75">
                {eyebrow}
              </span>
              <h2 id={titleId} className="font-serif text-lg font-bold text-ink sm:text-xl">
                {title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-2 border-line bg-white p-1.5 text-ink shadow-soft-2"
            aria-label={t('common.close')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}
