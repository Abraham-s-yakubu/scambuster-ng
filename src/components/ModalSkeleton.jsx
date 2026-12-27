import React from 'react';

/**
 * Sheet-shaped placeholder shown while a lazy screen loads. It only fades in
 * after a short delay, so a fast load never flashes it (see .skeleton-sheet).
 */
export default function ModalSkeleton({ label = 'Loading' }) {
  return (
    <div
      className="skeleton-sheet fixed inset-0 z-50 flex items-end justify-center bg-ink/55 sm:items-center sm:p-4"
      role="status"
      aria-label={label}
    >
      <div className="w-full max-w-2xl rounded-t-2xl bg-white p-5 sm:rounded-2xl sm:p-6">
        <div className="skeleton-bar h-6 w-2/5 rounded-lg" />
        <div className="skeleton-bar mt-5 h-4 w-full rounded-lg" />
        <div className="skeleton-bar mt-2.5 h-4 w-11/12 rounded-lg" />
        <div className="skeleton-bar mt-2.5 h-4 w-3/5 rounded-lg" />
        <div className="skeleton-bar mt-6 h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}
