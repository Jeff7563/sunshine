import { useEffect, useRef, useState } from 'react';

export const useReportZoom = () => {
  const [zoomPercent, setZoomPercent] = useState(100);
  const designViewportRef = useRef<HTMLDivElement | null>(null);
  const zoomScale = zoomPercent / 100;

  const applyZoom = (next: number) => {
    const bounded = Math.min(200, Math.max(25, Math.round(next)));
    setZoomPercent(bounded);
  };

  const nudgeZoom = (delta: number) => {
    applyZoom(zoomPercent + delta);
  };

  useEffect(() => {
    const container = designViewportRef.current;
    if (!container) {
      return undefined;
    }

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) {
        return;
      }
      event.preventDefault();
      const delta = event.deltaY < 0 ? 5 : -5;
      setZoomPercent((current) => Math.min(200, Math.max(25, current + delta)));
    };

    container.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', onWheel);
    };
  }, []);

  return {
    applyZoom,
    designViewportRef,
    nudgeZoom,
    zoomPercent,
    zoomScale,
  };
};
