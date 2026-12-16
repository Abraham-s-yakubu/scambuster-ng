import React, { useState } from 'react';
import {
  Code2,
  ShieldAlert,
  ShieldCheck,
  Calendar,
  Bug,
  Copy,
  Check,
} from 'lucide-react';

function AuthBadge({ label, value }) {
  const normalized = (value || '').toUpperCase();
  const isPass = normalized === 'PASS';
  const isFail = normalized === 'FAIL';

  const style = isPass
    ? 'bg-[#CCFF00] text-[#111111]'
    : isFail
    ? 'bg-[#FF3B30] text-white'
    : 'bg-[#F4F1EA] text-[#111111]';

  return (
    <div className={`border-2 border-[#111111] px-2.5 py-2 ${style}`}>
      <div className="font-mono text-[10px] font-bold uppercase tracking-wider opacity-75">
        {label}
      </div>
      <div className="mt-0.5 font-mono text-xs font-bold">{value}</div>
    </div>
  );
}

export default function AnalystPanel({ analystData, compact = false }) {
  const [codeTab, setCodeTab] = useState('vulnerable');
  const [copied, setCopied] = useState(false);

  if (!analystData) return null;

  const activeCode =
    codeTab === 'vulnerable' ? analystData.vulnerableCode : analystData.patchedCode;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard may be unavailable
    }
  };

  return (
    <div
      className={`border-2 border-[#111111] bg-white text-[#111111] shadow-[4px_4px_0px_#111111] ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-[#111111] pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center border-2 border-[#111111] bg-[#111111] text-[#CCFF00]">
            <Code2 className="h-4 w-4" />
          </div>
          <h3 className="font-serif text-base font-bold text-[#111111]">
            Analyst & <em className="italic">Dev</em> Telemetry
          </h3>
        </div>
        <span className="border border-[#111111] bg-[#CCFF00] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
          FORENSICS
        </span>
      </div>

      {/* SPF / DKIM / DMARC */}
      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <AuthBadge label="SPF" value={analystData.spf} />
        <AuthBadge label="DKIM" value={analystData.dkim} />
        <AuthBadge label="DMARC" value={analystData.dmarc} />
      </div>

      {/* Domain Age & Vector */}
      <div className="mt-3 space-y-2 border-2 border-dashed border-[#111111]/40 bg-[#F4F1EA] p-3 text-xs">
        <div className="flex items-start gap-2">
          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111111]" />
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-bold uppercase text-neutral-600">
              Domain Age:{' '}
            </span>
            <span className="break-words font-mono text-[#111111]">
              {analystData.domainAge}
            </span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Bug className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF3B30]" />
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-bold uppercase text-neutral-600">
              Vector:{' '}
            </span>
            <span className="text-[#111111]">{analystData.vulnerability}</span>
          </div>
        </div>
      </div>

      {/* Code Comparison */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex border-2 border-[#111111] bg-[#F4F1EA]">
            <button
              type="button"
              onClick={() => setCodeTab('vulnerable')}
              className={`flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition ${
                codeTab === 'vulnerable'
                  ? 'bg-[#FF3B30] text-white'
                  : 'text-[#111111] hover:bg-white'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('patched')}
              className={`flex items-center gap-1.5 border-l-2 border-[#111111] px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition ${
                codeTab === 'patched'
                  ? 'bg-[#CCFF00] text-[#111111]'
                  : 'text-[#111111] hover:bg-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Patched
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="brutal-btn inline-flex items-center gap-1 bg-white px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-[#111111]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="mt-2 overflow-x-auto border-2 border-[#111111] bg-[#111111] p-3.5">
          <pre className="font-mono text-[11.5px] leading-relaxed text-[#F4F1EA]">
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
