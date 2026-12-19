import React, { useState } from 'react';
import {
  Lock,
  RotateCw,
  Inbox,
  Send,
  AlertOctagon,
  Trash2,
  Star,
  Reply,
  MoreHorizontal,
  Flag,
  Globe,
  Shield,
} from 'lucide-react';

export default function PCSimulator({
  scenario,
  flaggedParts,
  onTogglePart,
  senderFlagged,
  onToggleSender,
}) {
  const [hoveredUrl, setHoveredUrl] = useState(null);
  const isPortal = scenario.platform.toLowerCase() === 'web portal';

  const renderMessageParts = () => (
    <div className="text-[14.5px] leading-[1.75] text-slate-800">
      {scenario.messageParts.map((part) => {
        const isFlagged = flaggedParts.includes(part.id);

        if (part.isLink) {
          // Inspecting a link and flagging it are separate actions: the link
          // itself only previews its real destination, the small flag button
          // beside it marks it as suspicious.
          return (
            <span key={part.id} className="inline">
              <button
                type="button"
                onMouseEnter={() => setHoveredUrl(part.trueUrl || part.text)}
                onMouseLeave={() => setHoveredUrl(null)}
                onFocus={() => setHoveredUrl(part.trueUrl || part.text)}
                onBlur={() => setHoveredUrl(null)}
                onClick={() => setHoveredUrl(part.trueUrl || part.text)}
                className={`inline break-all text-left font-medium underline decoration-2 underline-offset-2 transition ${
                  isFlagged
                    ? 'rounded bg-rose-100 px-1.5 py-0.5 text-rose-800 decoration-rose-500 ring-1 ring-rose-400'
                    : 'rounded px-0.5 text-blue-600 decoration-blue-500/60 hover:bg-blue-50'
                }`}
                title="Hover or click to preview where this link really goes"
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
                    : 'border-slate-300 bg-white text-slate-500 hover:bg-amber-50'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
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
                ? 'bg-rose-100 px-1 py-0.5 text-rose-950 ring-1 ring-rose-400'
                : 'px-0.5 hover:bg-amber-50'
            }`}
            title="Click to flag suspicious text"
          >
            {part.text}
            {isFlagged && (
              <Flag className="mx-0.5 inline h-3.5 w-3.5 text-rose-600" />
            )}
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-3xl select-none">
      {/* Brutalist Desktop Browser Window */}
      <div className="relative flex flex-col overflow-hidden border-2 border-[#111111] bg-white shadow-[5px_5px_0px_#111111]">
        {/* Window Top Chrome & Tab */}
        <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#F4F1EA] px-4 pt-2.5">
          <div className="flex items-center gap-2 pb-2.5">
            <span className="h-3 w-3 border border-[#111111] bg-[#FF3B30]" />
            <span className="h-3 w-3 border border-[#111111] bg-[#CCFF00]" />
            <span className="h-3 w-3 border border-[#111111] bg-white" />
            <div className="ml-3 hidden items-center gap-2 border-2 border-b-0 border-[#111111] bg-white px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-[#111111] sm:flex">
              <Globe className="h-3.5 w-3.5" />
              <span>{isPortal ? 'Sign-In Portal' : 'NaijaMail · Inbox'}</span>
            </div>
          </div>
          <span className="pb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-600">
            Browser Sim
          </span>
        </div>

        {/* Address Bar (clickable in Web Portal mode to flag suspicious domain) */}
        <div className="flex min-w-0 items-center gap-2 border-b-2 border-[#111111] bg-white px-3 py-2 sm:gap-2.5 sm:px-4">
          <RotateCw className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
          <button
            type="button"
            aria-pressed={isPortal ? senderFlagged : undefined}
            onClick={isPortal ? onToggleSender : undefined}
            className={`flex min-w-0 flex-1 items-center gap-2 border-2 border-[#111111] px-3 py-1.5 text-left text-xs transition sm:px-3.5 ${
              isPortal && senderFlagged
                ? 'bg-[#FFE4E6] text-[#111111]'
                : isPortal
                ? 'bg-[#F4F1EA] text-[#111111] hover:bg-[#CCFF00]/40'
                : 'cursor-default bg-[#F4F1EA] text-[#111111]'
            }`}
            title={
              isPortal
                ? 'Click address bar to flag suspicious website URL'
                : undefined
            }
          >
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#111111]" />
            <span className="truncate font-mono text-[11.5px]">
              {scenario.browserUrl || 'https://webmail.naijamail.ng/inbox'}
            </span>
            {isPortal && senderFlagged && (
              <Flag className="ml-auto h-3.5 w-3.5 shrink-0 text-[#FF3B30]" />
            )}
          </button>
        </div>

        {/* Email / Web Portal Body */}
        <div className="relative flex min-h-[340px] flex-col sm:min-h-[420px] md:flex-row">
          {!isPortal && (
            <aside className="hidden w-44 shrink-0 border-r border-slate-100 bg-[#FAFAFA] p-3 md:block">
              <div className="mb-3 rounded-xl bg-slate-900 px-3 py-2 text-center text-xs font-semibold text-white">
                NaijaMail
              </div>
              <nav className="space-y-1 text-xs font-medium text-slate-600">
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-2.5 py-2 font-semibold text-[#0E7C5B]">
                  <span className="flex items-center gap-2">
                    <Inbox className="h-3.5 w-3.5" /> Inbox
                  </span>
                  <span className="rounded-full bg-[#0E7C5B] px-1.5 py-0.5 text-[10px] text-white">
                    1
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-500">
                  <Star className="h-3.5 w-3.5" /> Starred
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-500">
                  <Send className="h-3.5 w-3.5" /> Sent
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-500">
                  <AlertOctagon className="h-3.5 w-3.5" /> Spam
                </div>
                <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-slate-500">
                  <Trash2 className="h-3.5 w-3.5" /> Trash
                </div>
              </nav>
            </aside>
          )}

          {isPortal ? (
            /* Authentic Web Portal UI */
            <div className="flex flex-1 flex-col items-center justify-center bg-[#F8FAFC] p-6 pb-12">
              <div className="animate-bubble-in w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    {scenario.portalTitle ? (
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0E7C5B]/10 text-[#0E7C5B]">
                        <Globe className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="grid h-8 w-8 grid-cols-2 gap-0.5 rounded-lg bg-slate-100 p-1.5">
                        <span className="rounded-[2px] bg-[#F25022]" />
                        <span className="rounded-[2px] bg-[#7FBA00]" />
                        <span className="rounded-[2px] bg-[#00A4EF]" />
                        <span className="rounded-[2px] bg-[#FFB900]" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {scenario.portalTitle || 'Enterprise 365 Portal'}
                      </p>
                      <button
                        type="button"
                        aria-pressed={senderFlagged}
                        onClick={onToggleSender}
                        className={`flex items-center gap-1 rounded px-1 py-0.5 text-[11px] transition ${
                          senderFlagged
                            ? 'bg-rose-100 font-semibold text-rose-800 ring-1 ring-rose-400'
                            : 'text-slate-500 hover:bg-amber-50'
                        }`}
                        title="Click to flag portal sender/domain"
                      >
                        <span>{scenario.sender}</span>
                        {senderFlagged && (
                          <Flag className="h-3 w-3 text-rose-600" />
                        )}
                      </button>
                    </div>
                  </div>
                  <Shield className="h-5 w-5 text-slate-300" />
                </div>

                {scenario.subject && (
                  <h2 className="mt-4 font-display text-base font-bold text-slate-900">
                    {scenario.subject}
                  </h2>
                )}

                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  {renderMessageParts()}
                </div>

                <p className="mt-3 text-center text-[11.5px] text-slate-600">
                  Tip: Check the browser address bar above or hover the link to verify the real domain
                </p>
              </div>
            </div>
          ) : (
            /* Authentic Desktop Email Client UI */
            <div className="flex flex-1 flex-col bg-white pb-8">
              <div className="animate-bubble-in flex-1 p-5 sm:p-6">
                {scenario.subject && (
                  <h2 className="font-display text-lg font-bold leading-snug text-slate-900">
                    {scenario.subject}
                  </h2>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-700">
                      {scenario.sender.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <button
                        type="button"
                        aria-pressed={senderFlagged}
                        onClick={onToggleSender}
                        className={`flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left text-xs font-semibold transition sm:text-sm ${
                          senderFlagged
                            ? 'bg-rose-100 text-rose-900 ring-1 ring-rose-400'
                            : 'text-slate-900 hover:bg-amber-50'
                        }`}
                        title="Click to flag sender address as suspicious"
                      >
                        <span className="break-all">{scenario.sender}</span>
                        {senderFlagged && (
                          <Flag className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                        )}
                      </button>
                      <p className="px-1.5 text-xs text-slate-500">
                        to me · {scenario.timestamp || 'Today, 12:30 PM'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-400">
                    <span className="rounded-lg border border-slate-200 p-1.5">
                      <Reply className="h-3.5 w-3.5" />
                    </span>
                    <span className="rounded-lg border border-slate-200 p-1.5">
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-slate-100 bg-[#FAFAFA] p-4 sm:p-5">
                  {renderMessageParts()}
                </div>

                <p className="mt-3 text-xs text-slate-600">
                  Click any suspicious sentence or sender address to flag it · Hover links to check their true URL below, then use the small flag beside a link to mark it
                </p>
              </div>
            </div>
          )}

          {/* Authentic Bottom-Left Browser URL Status Bar */}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-end justify-start">
            <div
              className={`max-w-[92%] truncate border-r-2 border-t-2 border-[#111111] px-3 py-1 font-mono text-[11.5px] font-semibold transition-all duration-150 ${
                hoveredUrl
                  ? 'bg-[#111111] text-[#CCFF00]'
                  : 'bg-[#F4F1EA] text-neutral-600'
              }`}
            >
              {hoveredUrl || 'Tap or hover any link to inspect destination URL'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
