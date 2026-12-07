import { useEffect, useState } from 'react';

export function useQuietUpdatePill(currentView) {
  const [updateReady, setUpdateReady] = useState(false);
  const [isFreshSession, setIsFreshSession] = useState(true);

  const busyViews = ['cart', 'delivery', 'payment', 'verifying'];
  const isBusyView = busyViews.includes(currentView);

  useEffect(() => {
    // After the initial mount settles, subsequent background updates
    // are treated as "user is already on the page"
    const sessionTimer = setTimeout(() => {
      setIsFreshSession(false);
    }, 3000);

    if (!('serviceWorker' in navigator)) {
      return () => clearTimeout(sessionTimer);
    }

    let registrationRef = null;

    const checkForUpdate = () => {
      if (registrationRef) {
        registrationRef.update().catch(() => {});
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkForUpdate();
      }
    };

    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;
      registrationRef = reg;

      if (reg.waiting) {
        setUpdateReady(true);
      }

      reg.addEventListener('updatefound', () => {
        const installingWorker = reg.installing;
        if (!installingWorker) return;

        installingWorker.addEventListener('statechange', () => {
          if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
            setUpdateReady(true);
          }
        });
      });
    }).catch(() => {});

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      clearTimeout(sessionTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const applyUpdate = () => {
    setUpdateReady(false);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
        window.location.reload();
      }).catch(() => window.location.reload());
    } else {
      window.location.reload();
    }
  };

  const dismissPill = () => {
    setUpdateReady(false);
  };

  // Show ONLY when:
  // 1) A real update is waiting
  // 2) User is already on the page (not a fresh first-load entry)
  // 3) User is not in an active checkout/payment view
  const shouldShowPill = updateReady && !isFreshSession && !isBusyView;

  return {
    shouldShowPill,
    applyUpdate,
    dismissPill
  };
}