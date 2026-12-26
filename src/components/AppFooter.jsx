import React, { useState } from 'react';
import { Gauge, Download, BarChart3, CheckCircle2, Share } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useInstallPrompt, useOfflineReady } from '../hooks/useAppStatus';
import { readLowData, setLowData } from '../utils/prefs';
import {
  analyticsUserCanOptOut,
  analyticsIsOptedOut,
  setAnalyticsOptOut,
} from '../utils/analytics';

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-2xl border-2 border-line transition-colors ${
        checked ? 'bg-brand-300' : 'bg-white'
      }`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-2xl border-2 border-line bg-ink transition-all ${
          checked ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  );
}

/** Device settings: low-data mode, install, anonymous usage counts. */
export default function AppFooter() {
  const { t } = useLanguage();
  const offlineReady = useOfflineReady();
  const { canInstall, install, showIosHint } = useInstallPrompt();
  const [lowData, setLowDataState] = useState(readLowData);
  const showStats = analyticsUserCanOptOut();
  const [statsOn, setStatsOn] = useState(() => !analyticsIsOptedOut());

  return (
    <footer className="mt-10 rounded-2xl border-2 border-line bg-white p-4 sm:p-5">
      <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
        {t('footer.title')}
      </h2>

      <div className="mt-3 space-y-3.5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <Gauge className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
            <div>
              <p className="text-sm font-bold text-ink">{t('footer.lowData')}</p>
              <p className="text-xs leading-relaxed text-neutral-600">{t('footer.lowDataHint')}</p>
            </div>
          </div>
          <Switch
            checked={lowData}
            label={t('footer.lowData')}
            onChange={(on) => {
              setLowDataState(on);
              setLowData(on);
            }}
          />
        </div>

        {showStats && (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <BarChart3 className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
              <div>
                <p className="text-sm font-bold text-ink">{t('footer.stats')}</p>
                <p className="text-xs leading-relaxed text-neutral-600">{t('footer.statsHint')}</p>
              </div>
            </div>
            <Switch
              checked={statsOn}
              label={t('footer.stats')}
              onChange={(on) => {
                setStatsOn(on);
                setAnalyticsOptOut(!on);
              }}
            />
          </div>
        )}

        {canInstall && (
          <button
            type="button"
            onClick={install}
            className="brutal-btn inline-flex items-center gap-2 btn-primary px-4 py-2 font-mono text-xs font-bold uppercase "
          >
            <Download className="h-4 w-4" />
            {t('footer.install')}
          </button>
        )}
        {showIosHint && (
          <p className="flex items-start gap-2 text-xs leading-relaxed text-neutral-700">
            <Share className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {t('footer.iosHint')}
          </p>
        )}
        {offlineReady && (
          <p className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase text-ink">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            {t('footer.offlineReady')}
          </p>
        )}
      </div>
    </footer>
  );
}
