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
    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
    : isFail
    ? 'border-rose-200 bg-rose-50 text-rose-800'
    : 'border-amber-200 bg-amber-50 text-amber-800';

  return (
    <div className={`rounded-xl border px-3 py-2 ${style}`}>
      <div className="text-[10px] font-semibold uppercase tracking-wider opacity-75">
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
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-sm ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Analyst & Dev Inspector
            </h3>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600">
          Telemetry
        </span>
      </div>

      {/* SPF / DKIM / DMARC */}
      <div className="mt-3.5 grid grid-cols-3 gap-2">
        <AuthBadge label="SPF" value={analystData.spf} />
        <AuthBadge label="DKIM" value={analystData.dkim} />
        <AuthBadge label="DMARC" value={analystData.dmarc} />
      </div>

      {/* Domain Age & Vector */}
      <div className="mt-3 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs">
        <div className="flex items-start gap-2">
          <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <div>
            <span className="font-semibold text-slate-600">Domain Age: </span>
            <span className="font-mono text-slate-900">{analystData.domainAge}</span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <Bug className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
          <div>
            <span className="font-semibold text-slate-600">Issue: </span>
            <span className="text-slate-800">{analystData.vulnerability}</span>
          </div>
        </div>
      </div>

      {/* Code Comparison */}
      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setCodeTab('vulnerable')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition ${
                codeTab === 'vulnerable'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => setCodeTab('patched')}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 font-semibold transition ${
                codeTab === 'patched'
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Patched
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" />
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

        <div className="mt-2 overflow-x-auto rounded-xl bg-[#161B22] p-3.5 shadow-inner">
          <pre className="font-mono text-[11.5px] leading-relaxed text-slate-100">
            <code>{activeCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
