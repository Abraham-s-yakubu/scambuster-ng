import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useAppStatus';
import { useLanguage } from '../i18n/LanguageContext';

/** Thin notice while the device is offline. Practice keeps working. */
export default function OfflineBanner() {
  const online = useOnlineStatus();
  const { t } = useLanguage();
  if (online) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b-2 border-line bg-ink px-3.5 py-1.5 text-center font-mono text-[11px] font-bold uppercase text-brand-300"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>{t('offline.banner')}</span>
    </div>
  );
}
