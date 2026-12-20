import { useCallback, useEffect, useState } from 'react';
import { analytics } from '../utils/analytics';

/** True while the browser has a connection (a hint, not a guarantee). */
export function useOnlineStatus() {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

/** True once a service worker controls the page, i.e. it can open offline. */
export function useOfflineReady() {
  const [ready, setReady] = useState(
    () => typeof navigator !== 'undefined' && Boolean(navigator.serviceWorker?.controller)
  );
  useEffect(() => {
    if (!navigator.serviceWorker) return undefined;
    const update = () => setReady(Boolean(navigator.serviceWorker.controller));
    navigator.serviceWorker.addEventListener('controllerchange', update);
    // The worker may become ready shortly after the first load.
    navigator.serviceWorker.ready.then(update).catch(() => {});
    return () => navigator.serviceWorker.removeEventListener('controllerchange', update);
  }, []);
  return ready;
}

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
  );
}

/**
 * "Add to home screen". Chrome/Android fire `beforeinstallprompt`; iOS Safari
 * has no such event, so we only report `showIosHint` there.
 */
export function useInstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [installed, setInstalled] = useState(() => typeof window !== 'undefined' && isStandalone());

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    const onInstalled = () => {
      setDeferred(null);
      setInstalled(true);
      analytics.track('app-installed');
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferred) return;
    deferred.prompt();
    try {
      await deferred.userChoice;
    } finally {
      setDeferred(null);
    }
  }, [deferred]);

  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const isIos = /iphone|ipad|ipod/i.test(ua);

  return {
    canInstall: Boolean(deferred) && !installed,
    install,
    showIosHint: isIos && !installed && !deferred,
  };
}
