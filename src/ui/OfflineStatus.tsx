import { useEffect, useState } from 'react';

/** One quiet line, shown only after the whole app is really saved on the device. */
export function OfflineStatus() {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Both exist only on HTTPS and localhost.
    if (!('serviceWorker' in navigator) || !('caches' in window)) return;
    navigator.serviceWorker.ready
      .then(() => caches.match(new URL('./', window.location.href).href))
      .then((page) => setSaved(page !== undefined))
      .catch(() => {});
  }, []);

  if (!saved) return null;
  return <p className="muted offline-status">✓ האתר שמור במכשיר ועובד גם בלי אינטרנט</p>;
}
