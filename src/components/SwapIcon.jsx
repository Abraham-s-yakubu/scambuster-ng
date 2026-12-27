import React, { useEffect, useRef, useState } from 'react';

/**
 * Swaps one icon for another with a short blur cross-fade (scale 0.8 to 1 and
 * 4 px blur, 140 ms), so a state change reads as the same control changing,
 * not as a different control popping in.
 */
export default function SwapIcon({ icon: Icon, className = 'h-4 w-4' }) {
  const last = useRef(Icon);
  const [prev, setPrev] = useState(null);

  useEffect(() => {
    if (last.current === Icon) return undefined;
    setPrev(() => last.current);
    last.current = Icon;
    const id = setTimeout(() => setPrev(null), 160);
    return () => clearTimeout(id);
  }, [Icon]);

  const Prev = prev;
  return (
    <span className={`relative inline-flex shrink-0 ${className}`} aria-hidden="true">
      <Icon key={Icon.displayName || Icon.name} className={`h-full w-full ${Prev ? 'swap-in' : ''}`} />
      {Prev && <Prev className="swap-out absolute inset-0 h-full w-full" />}
    </span>
  );
}
