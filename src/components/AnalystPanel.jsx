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
    ? 'bg-brand-300 text-ink'
    : isFail
    ? 'bg-alert text-white'
    : 'bg-parchment text-ink';

  return (
    <div className={`rounded-2xl border-2 border-line px-2.5 py-2 ${style}`}>
      <div className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-75">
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
      className={`rounded-2xl border-2 border-line bg-white text-ink shadow-soft-4 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-line pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-2xl border-2 border-line bg-ink text-brand-300">
            <Code2 className="h-4 w-4" />
          </div>
          <h3 className="font-serif text-base font-bold text-ink">
            Analyst & <em className="italic">Dev</em> Telemetry
          </h3>
        </div>
        <span className="rounded-md border border-line bg-brand-300 px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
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
      <div className="mt-3 space-y-2 border-2 border-dashed border-line/40 bg-parchment p-3 text-xs">
        <div className="flex items-start gap-2">
          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink" />
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-bold uppercase text-neutral-600">
              Domain Age:{' '}
            </span>
            <span className="break-words font-mono text-ink">
              {analystData.domainAge}
            </span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Bug className="mt-0.5 h-3.5 w-3.5 shrink-0 text-alert" />
          <div className="min-w-0">
            <span className="font-mono text-[11px] font-bold uppercase text-neutral-600">
              Vector:{' '}
            </span>
            <span className="text-ink">{analystData.vulnerability}</span>
          </div>
        </div>
      </div>

      {/* Code Comparison */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-2xl border-2 border-line bg-parchment">
            <button
              type="button"
              onClick={() => setCodeTab('vulnerable')}
              className={`flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition ${
                codeTab === 'vulnerable'
                  ? 'bg-alert text-white'
                  : 'text-ink hover:bg-white'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('patched')}
              className={`flex items-center gap-1.5 border-l-2 border-line px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition ${
                codeTab === 'patched'
                  ? 'bg-brand-300 text-ink'
                  : 'text-ink hover:bg-white'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Patched
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="brutal-btn inline-flex items-center gap-1 bg-white px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-ink"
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

        <div className="mt-2 overflow-x-auto rounded-2xl border-2 border-line bg-ink p-3.5">
          <pre className="font-mono text-[11.5px] leading-relaxed text-parchment">
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
