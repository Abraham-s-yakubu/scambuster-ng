import React from 'react';

// A short burst of paper squares. Pieces are fixed (not random) so a re-render
// never restarts or reshuffles them. Hidden by CSS in Low-data mode and for
// people who ask their device for less motion.
const COLORS = ['bg-brand-400', 'bg-gold', 'bg-ink', 'bg-alert', 'bg-white'];

function buildPieces(count) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.21;
    const dist = 70 + ((i * 37) % 70);
    return {
      key: i,
      color: COLORS[i % COLORS.length],
      w: 6 + (i % 3) * 2,
      h: 6 + ((i + 1) % 3) * 3,
      style: {
        '--dx': `${Math.round(Math.cos(angle) * dist)}px`,
        '--dy': `${Math.round(Math.sin(angle) * dist - 20)}px`,
        '--rot': `${(i % 2 ? 1 : -1) * (180 + i * 23)}deg`,
        animationDelay: `${(i % 4) * 40}ms`,
        width: undefined,
      },
    };
  });
}

export default function Confetti({ count = 18, className = '' }) {
  const pieces = React.useMemo(() => buildPieces(count), [count]);
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      {pieces.map((p) => (
        <span
          key={p.key}
          className={`confetti-piece border border-ink ${p.color}`}
          style={{ ...p.style, width: p.w, height: p.h }}
        />
      ))}
    </span>
  );
}
