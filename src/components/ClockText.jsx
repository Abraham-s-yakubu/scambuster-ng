import React from 'react';
import { useClockSeconds } from '../hooks/useClock';
import { formatTime } from '../utils/clock';

export default function ClockText({ clock }) {
  return <span className="tabular-nums">{formatTime(useClockSeconds(clock))}</span>;
}
