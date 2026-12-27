import React from 'react';

/** Accessible on/off switch (44 px wide touch area comes from the padding around it). */
export default function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full border-2 border-line transition-colors duration-150 ${
        checked ? 'bg-brand-500' : 'bg-white'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-[left] duration-150 ${
          checked ? 'left-[22px] bg-white' : 'left-0.5'
        }`}
      />
    </button>
  );
}
