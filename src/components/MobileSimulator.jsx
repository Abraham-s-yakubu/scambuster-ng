import React, { useEffect, useRef, useState } from 'react';
import {
  Wifi,
  BatteryFull,
  Signal,
  ChevronLeft,
  Phone,
  Video,
  MoreVertical,
  CheckCheck,
  Send,
  Plus,
  Smile,
  Camera,
  Mic,
  Flag,
  Link2,
  Forward,
  UserRound,
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  PhoneOff,
  MicOff,
  Grid,
} from 'lucide-react';
import { prefersLessMotion } from '../utils/motion';

const WAVEFORM_HEIGHTS = [
  35, 65, 90, 50, 80, 100, 60, 45, 85, 70, 95, 55, 75, 90, 45, 70, 50, 35,
];

function playConnectTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
    setTimeout(() => ctx.close().catch(() => {}), 250);
  } catch {
    // Web Audio API unavailable
  }
}

export default function MobileSimulator({
  scenario,
  flaggedParts,
  onTogglePart,
  senderFlagged,
  onToggleSender,
}) {
  const [inspectedUrl, setInspectedUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [callProgress, setCallProgress] = useState(0);
  const timerRef = useRef(null);
  // WhatsApp only: a brief "typing…" before the message appears. Skipped in
  // Low-data mode and for people who ask for reduced motion.
  const [typing, setTyping] = useState(
    () => scenario.platform.toLowerCase() === 'whatsapp' && !prefersLessMotion()
  );

  const platformLower = scenario.platform.toLowerCase();
  const isWhatsApp = platformLower === 'whatsapp';
  const isVoiceCall = platformLower === 'voice call';
  // Spoken text runs at roughly 2.3 words per second. Never let the simulated
  // call end before the voice has finished reading the whole transcript.
  const wordCount = scenario.messageParts.reduce(
    (total, part) => total + part.text.trim().split(/\s+/).length,
    0
  );
  const duration = Math.max(
    scenario.audioDurationSeconds || 0,
    Math.ceil(wordCount / 2.3),
    1
  );

  // A short, fixed pause: frequent actions should feel quick.
  const typingMs = 350;
  useEffect(() => {
    if (!typing) return undefined;
    const id = setTimeout(() => setTyping(false), typingMs);
    return () => clearTimeout(id);
  }, [typing, typingMs]);

  const clearPlaybackTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Pause / reset: stops the timer and silences the voice.
  const stopPlayback = () => {
    setIsPlaying(false);
    clearPlaybackTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // Natural end of the call: stop the timer but let any remaining speech finish.
  const finishPlayback = () => {
    setIsPlaying(false);
    clearPlaybackTimer();
  };

  // Cleanup speech & timer on unmount or scenario change
  useEffect(() => {
    setCallProgress(0);
    setInspectedUrl(null);
    stopPlayback();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [scenario.id]);

  // Advance simulated call progress while playing
  useEffect(() => {
    if (!isPlaying) return undefined;
    timerRef.current = setInterval(() => {
      setCallProgress((prev) =>
        Math.min(duration, Number((prev + 0.1).toFixed(1)))
      );
    }, 100);
    return clearPlaybackTimer;
  }, [isPlaying, duration]);

  // End the call once progress reaches the end (kept out of the state updater
  // above because it has side effects).
  useEffect(() => {
    if (isPlaying && callProgress >= duration) finishPlayback();
  }, [isPlaying, callProgress, duration]);

  const speakTranscript = () => {
    if (
      isMuted ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const fullText = scenario.messageParts.map((p) => p.text).join(' ');
      const utterance = new SpeechSynthesisUtterance(fullText);
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice =
        voices.find((v) => /en-NG|en-GB|en-US/i.test(v.lang)) || voices[0];
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 0.96;
      utterance.pitch = 0.94;
      window.speechSynthesis.speak(utterance);
    } catch {
      // SpeechSynthesis unavailable
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    if (callProgress >= duration) {
      setCallProgress(0);
    }
    if (!isMuted) {
      playConnectTone();
      speakTranscript();
    }
    setIsPlaying(true);
  };

  const handleReplay = () => {
    stopPlayback();
    setCallProgress(0);
    setTimeout(() => {
      if (!isMuted) {
        playConnectTone();
        speakTranscript();
      }
      setIsPlaying(true);
    }, 60);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (
      nextMuted &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      window.speechSynthesis.cancel();
    }
  };

  const activePartIdx = isPlaying
    ? Math.min(
        scenario.messageParts.length - 1,
        Math.floor((callProgress / duration) * scenario.messageParts.length)
      )
    : -1;

  const renderMessageParts = (darkMode = false) => (
    <p
      className={`text-[14px] leading-[1.6] ${
        darkMode ? 'text-slate-200' : 'text-slate-900'
      }`}
    >
      {scenario.messageParts.map((part, idx) => {
        const isFlagged = flaggedParts.includes(part.id);
        const isSpokenNow = isVoiceCall && idx === activePartIdx;

        if (part.isLink) {
          // Inspecting a link and flagging it are separate actions: tapping the
          // link previews its real destination, the small flag button beside it
          // marks it as suspicious.
          return (
            <span key={part.id} className="inline">
              <button
                type="button"
                onMouseEnter={() => setInspectedUrl(part.trueUrl || part.text)}
                onMouseLeave={() => setInspectedUrl(null)}
                onFocus={() => setInspectedUrl(part.trueUrl || part.text)}
                onBlur={() => setInspectedUrl(null)}
                onClick={() => setInspectedUrl(part.trueUrl || part.text)}
                className={`inline break-all text-left font-medium underline decoration-2 underline-offset-2 transition active:scale-[0.99] ${
                  isFlagged
                    ? 'rounded bg-rose-100 px-1 text-rose-800 decoration-rose-500 ring-1 ring-rose-400'
                    : 'rounded px-0.5 text-[#026AA2] decoration-[#026AA2]/60 hover:bg-sky-50'
                }`}
                title="Tap to see where this link really goes"
              >
                {part.text}
              </button>
              <button
                type="button"
                onClick={() => onTogglePart(part.id)}
                aria-pressed={isFlagged}
                aria-label={
                  isFlagged ? 'Remove flag from this link' : 'Flag this link as suspicious'
                }
                title={isFlagged ? 'Remove flag' : 'Flag this link as suspicious'}
                className={`ml-1 inline-flex items-center rounded border px-1 py-0.5 align-middle transition ${
                  isFlagged
                    ? 'border-rose-400 bg-rose-100 text-rose-700'
                    : darkMode
                    ? 'border-white/30 bg-white/10 text-slate-200'
                    : 'border-slate-300 bg-white text-slate-500'
                }`}
              >
                <Flag className="h-3 w-3" />
              </button>
            </span>
          );
        }

        return (
          <span
            key={part.id}
            role="button"
            tabIndex={0}
            aria-pressed={isFlagged}
            onClick={() => onTogglePart(part.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTogglePart(part.id);
              }
            }}
            className={`cursor-pointer rounded transition-colors duration-150 ${
              isFlagged
                ? darkMode
                  ? 'animate-clue bg-rose-500/25 px-1 py-0.5 text-rose-100 ring-1 ring-rose-400'
                  : 'animate-clue bg-rose-100 px-1 py-0.5 text-rose-950 ring-1 ring-rose-400'
                : isSpokenNow
                ? 'bg-emerald-500/20 px-0.5 text-emerald-100'
                : darkMode
                ? 'px-0.5 hover:bg-white/10'
                : 'px-0.5 hover:bg-amber-50'
            }`}
            title="Tap to mark suspicious phrase"
          >
            {part.text}
            {isFlagged && (
              <Flag
                className={`mx-0.5 inline h-3 w-3 ${
                  darkMode ? 'text-rose-300' : 'text-rose-600'
                }`}
              />
            )}
          </span>
        );
      })}
    </p>
  );

  return (
    <div className="mx-auto w-full max-w-[350px] select-none">
      {/* Phone chassis */}
      <div className="relative rounded-[2.25rem] border-[4px] border-line bg-ink shadow-soft-6 sm:rounded-[2.6rem] sm:border-[6px]">
        {/* Side Hardware Buttons (hidden on narrow mobile) */}
        <div className="hidden sm:block absolute -left-[11px] top-24 h-8 w-[3px] rounded-l bg-[#333A46]" />
        <div className="hidden sm:block absolute -left-[11px] top-36 h-12 w-[3px] rounded-l bg-[#333A46]" />
        <div className="hidden sm:block absolute -right-[11px] top-32 h-14 w-[3px] rounded-r bg-[#333A46]" />

        {/* Screen */}
        <div
          className={`relative flex ${isVoiceCall ? 'h-[545px]' : 'h-[495px]'} flex-col overflow-hidden rounded-[1.85rem] sm:h-[585px] sm:rounded-[2.35rem] ${
            isVoiceCall ? 'bg-[#0F172A]' : 'bg-white'
          }`}
        >
          {/* Status Bar + Dynamic Island */}
          <div
            className={`relative z-10 flex items-center justify-between px-6 pb-2 pt-3 text-[11px] font-semibold ${
              isVoiceCall
                ? 'bg-[#0F172A] text-white'
                : isWhatsApp
                ? 'bg-[#075E54] text-white'
                : 'bg-[#F8F9FA] text-slate-900'
            }`}
          >
            <span className="tabular-nums">12:42</span>
            <div className="absolute left-1/2 top-2.5 h-[19px] w-[86px] -translate-x-1/2 rounded-full bg-[#111317]" />
            <div className="flex items-center gap-1.5">
              <Signal className="h-3.5 w-3.5" />
              <Wifi className="h-3.5 w-3.5" />
              <BatteryFull className="h-4 w-4" />
            </div>
          </div>

          {isVoiceCall ? (
            /* Authentic Phone Call / Deepfake Vishing UI */
            <div className="flex flex-1 flex-col justify-between bg-gradient-to-b from-[#0F172A] via-[#131F38] to-[#0B1120] px-4 pb-3 pt-3 text-white">
              {/* Caller Identity */}
              <div className="flex flex-col items-center text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isPlaying ? 'animate-pulse bg-emerald-400' : 'bg-slate-400'
                    }`}
                  />
                  {isPlaying
                    ? `Call Audio · 00:${String(Math.floor(callProgress)).padStart(2, '0')}`
                    : 'Incoming Voice Call'}
                </span>

                <button
                  type="button"
                  aria-pressed={senderFlagged}
                  onClick={onToggleSender}
                  className={`mt-2 flex items-center gap-3 rounded-2xl px-4 py-1.5 text-left transition ${
                    senderFlagged
                      ? 'bg-rose-500/20 ring-1 ring-rose-400'
                      : 'hover:bg-white/5'
                  }`}
                  title="Tap to flag suspicious caller number"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ${
                      isPlaying ? 'ring-4 ring-emerald-400/25' : ''
                    }`}
                  >
                    <Phone className="h-5 w-5 text-emerald-300" />
                  </div>
                  <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
                    <span>{scenario.senderName || 'Unknown Caller'}</span>
                    {senderFlagged && (
                      <Flag className="h-3.5 w-3.5 text-rose-300" />
                    )}
                  </div>
                  <div className="font-mono text-[11.5px] text-slate-300">
                    {scenario.sender}
                  </div>
                  </div>
                </button>
              </div>

              {/* Audio Player & Live Waveform */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E7C5B] text-white shadow-sm transition hover:bg-[#12946D] active:scale-95"
                    aria-label={isPlaying ? 'Pause call audio' : 'Play call audio'}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4" />
                    )}
                  </button>

                  {/* Waveform Bars */}
                  <div className="flex h-8 flex-1 items-center justify-center gap-[3px] px-1">
                    {WAVEFORM_HEIGHTS.map((h, i) => (
                      <span
                        key={i}
                        className={`w-[3px] rounded-full transition-colors ${
                          isPlaying
                            ? 'animate-voice-bar bg-emerald-400'
                            : (i / WAVEFORM_HEIGHTS.length) * duration <=
                              callProgress
                            ? 'bg-emerald-400/80'
                            : 'bg-white/25'
                        }`}
                        style={{
                          height: `${Math.max(25, h * 0.28)}px`,
                          animationDelay: `${(i % 5) * 110}ms`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      title="Replay call"
                      aria-label="Replay call"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                      title={isMuted ? 'Unmute voice' : 'Mute voice'}
                      aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}
                    >
                      {isMuted ? (
                        <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <span>
                    00:{String(Math.floor(callProgress)).padStart(2, '0')}
                  </span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-100"
                      style={{
                        width: `${Math.min(100, (callProgress / duration) * 100)}%`,
                      }}
                    />
                  </div>
                  <span>00:{String(duration).padStart(2, '0')}</span>
                </div>
              </div>

              {/* Interactive Transcript */}
              <div className="custom-scrollbar min-h-[120px] flex-1 overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/60 p-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <span>Live Call Transcript</span>
                  <span>Tap phrases to flag</span>
                </div>
                {renderMessageParts(true)}
              </div>

              {/* Decorative Phone Controls */}
              <div className="flex shrink-0 items-center justify-around pt-1 text-slate-300">
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                    <MicOff className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] text-slate-400">Mute</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
                    <Grid className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] text-slate-400">Keypad</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-white">
                    <PhoneOff className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] text-slate-400">End</span>
                </div>
              </div>

              {/* Home Indicator */}
              <div className="flex justify-center pt-1">
                <div className="h-1 w-28 rounded-full bg-white/25" />
              </div>
            </div>
          ) : (
            <>
              {/* App Top Bar: WhatsApp or SMS */}
              {isWhatsApp ? (
                <div className="flex items-center justify-between bg-[#075E54] px-3 pb-2.5 pt-1 text-white shadow-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <ChevronLeft className="h-5 w-5 shrink-0 text-white/90" />
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold text-white">
                      {scenario.senderName ? scenario.senderName.charAt(0) : 'U'}
                    </div>
                    <button
                      type="button"
                      aria-pressed={senderFlagged}
                      onClick={onToggleSender}
                      className={`min-w-0 rounded-lg px-1.5 py-0.5 text-left transition ${
                        senderFlagged
                          ? 'bg-rose-500/40 ring-1 ring-rose-200'
                          : 'hover:bg-white/10'
                      }`}
                      title="Tap to flag this sender"
                    >
                      <div className="flex items-center gap-1 truncate text-xs font-semibold">
                        <span className="truncate">
                          {scenario.senderName || scenario.sender}
                        </span>
                        {senderFlagged && (
                          <Flag className="h-3 w-3 shrink-0 text-rose-100" />
                        )}
                      </div>
                      <div className="truncate text-[11px] text-emerald-100/85">
                        {typing ? 'typing…' : scenario.sender}
                      </div>
                    </button>
                  </div>
                  <div className="flex items-center gap-3 pr-1 text-white/90">
                    <Video className="h-4 w-4" />
                    <Phone className="h-4 w-4" />
                    <MoreVertical className="h-4 w-4" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between border-b border-slate-200/80 bg-[#F8F9FA] px-3 pb-2.5 pt-1 text-slate-900">
                  <div className="flex items-center gap-0.5 text-sky-600">
                    <ChevronLeft className="h-5 w-5" />
                    <span className="text-xs font-medium">Messages</span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={senderFlagged}
                    onClick={onToggleSender}
                    className={`flex flex-col items-center rounded-xl px-2.5 py-1 transition ${
                      senderFlagged
                        ? 'bg-rose-100 ring-1 ring-rose-400'
                        : 'hover:bg-slate-200/70'
                    }`}
                    title="Tap to flag this sender"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                      <UserRound className="h-4 w-4" />
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-slate-900">
                      <span>{scenario.sender}</span>
                      {senderFlagged && <Flag className="h-3 w-3 text-rose-600" />}
                    </div>
                  </button>
                  <div className="w-14 text-right text-[11px] font-medium text-slate-400">
                    SMS
                  </div>
                </div>
              )}

              {/* Chat Thread */}
              <div
                className={`custom-scrollbar flex-1 space-y-3 overflow-y-auto p-3.5 ${
                  isWhatsApp ? 'whatsapp-bg' : 'bg-white'
                }`}
              >
                {isWhatsApp ? (
                  <div className="mx-auto max-w-[90%] rounded-lg bg-[#FFF4D6] px-2.5 py-1.5 text-center text-[11px] leading-snug text-slate-700 shadow-sm">
                    WhatsApp chat · Tap the sender or suspicious words to mark clues
                  </div>
                ) : (
                  <div className="text-center text-[11px] text-slate-400">
                    SMS Message · Tap sender or words to mark clues
                  </div>
                )}

                <div className="text-center text-[11px] font-medium text-slate-400">
                  Today, {scenario.timestamp || '12:04 PM'}
                </div>

                {/* "typing…" bubble (WhatsApp only), then the message */}
                {typing && (
                  <div className="animate-bubble-in flex justify-start" aria-hidden="true">
                    <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3.5 shadow-sm">
                      <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" style={{ animationDelay: '150ms' }} />
                      <span className="typing-dot h-2 w-2 rounded-full bg-slate-400" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}

                {/* Incoming Bubble */}
                {!typing && (
                <div className="animate-bubble-in flex justify-start">
                  <div
                    className={`relative max-w-[92%] rounded-2xl px-3.5 py-2.5 ${
                      isWhatsApp
                        ? 'rounded-tl-sm bg-white shadow-sm'
                        : 'rounded-bl-sm bg-[#EFEFF4] text-slate-900'
                    }`}
                  >
                    {isWhatsApp && scenario.forwarded && (
                      <div className="mb-1 flex items-center gap-1 text-[11px] italic text-slate-500">
                        <Forward className="h-3 w-3" />
                        <span>Forwarded many times</span>
                      </div>
                    )}

                    {renderMessageParts(false)}

                    <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-slate-400">
                      <span>{scenario.timestamp || '12:04 PM'}</span>
                      {isWhatsApp && (
                        <CheckCheck className="h-3.5 w-3.5 text-sky-500" />
                      )}
                    </div>
                  </div>
                </div>
                )}
              </div>

              {/* Link Destination Preview Sheet */}
              {inspectedUrl && (
                <div className="animate-slide-up border-t border-slate-200 bg-slate-900 px-3.5 py-2.5 text-xs text-white">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                      <Link2 className="h-3.5 w-3.5" />
                      <span>Link actually opens:</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedUrl(null)}
                      className="rounded p-0.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                      aria-label="Close link preview"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 break-all font-mono text-[11px] text-slate-100">
                    {inspectedUrl}
                  </p>
                </div>
              )}

              {/* Composer Bar */}
              {isWhatsApp ? (
                <div className="flex items-center gap-2 bg-[#F0F2F5] px-2.5 py-2">
                  <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs text-slate-400 shadow-sm">
                    <Smile className="h-4 w-4 text-slate-400" />
                    <span className="flex-1">Message</span>
                    <Camera className="h-4 w-4 text-slate-400" />
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#00A884] text-white">
                    <Mic className="h-4 w-4" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 border-t border-slate-100 bg-[#F8F9FA] px-3 py-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div className="flex flex-1 items-center justify-between rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-400">
                    <span>Text Message</span>
                    <Send className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>
              )}

              {/* Home Indicator */}
              <div className="flex justify-center bg-[#F8F9FA] pb-2 pt-1">
                <div className="h-1 w-28 rounded-full bg-slate-300" />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
