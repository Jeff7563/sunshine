import { useEffect, useState } from 'react';

const STORAGE_KEY = 'dashboard_entrance_v2';

export function useDashboardEntrance() {
  const [shouldAnimate] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !sessionStorage.getItem(STORAGE_KEY);
  });
  const [revealed, setRevealed] = useState(!shouldAnimate);

  useEffect(() => {
    if (!shouldAnimate) return;

    sessionStorage.setItem(STORAGE_KEY, '1');

    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        setRevealed(true);
      });
    });

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [shouldAnimate]);

  return { shouldAnimate, revealed };
}
