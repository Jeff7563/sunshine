import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { AccessibleMenuEntry } from '../hooks/useDashboardAccess';
import MenuCardSymbol from './MenuCardSymbol';

const ROTATE_MS = 10_000;
const VISIBLE_COUNT = 4;
const MAX_INDICATORS = 5;
const CARD_GAP_PX = 12;
const SLIDE_MS = 580;
const APPLE_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';

type Props = {
  entries: AccessibleMenuEntry[];
  brandColor: string;
};

function getIndicatorWindow(index: number, count: number): number[] {
  if (count <= MAX_INDICATORS) {
    return Array.from({ length: count }, (_, i) => i);
  }

  let start = index - Math.floor(MAX_INDICATORS / 2);
  start = Math.max(0, Math.min(start, count - MAX_INDICATORS));
  return Array.from({ length: MAX_INDICATORS }, (_, i) => start + i);
}

function getColumnCount(width: number) {
  return width >= 1024 ? VISIBLE_COUNT : 2;
}

type CardProps = {
  entry: AccessibleMenuEntry;
  brandColor: string;
  width: number;
};

const RotatorCard = memo(function RotatorCard({ entry, brandColor, width }: CardProps) {
  return (
    <Link
      to={entry.path}
      className="group relative shrink-0 overflow-hidden flex flex-col gap-2.5 p-3.5 h-full min-h-[120px] rounded-xl border border-zinc-100 bg-white hover:border-zinc-200 hover:shadow-sm transition-[border-color,box-shadow] duration-300 ease-out"
      style={{ width }}
    >
      <MenuCardSymbol
        name={entry.name}
        path={entry.path}
        rootName={entry.rootName}
        brandColor={brandColor}
      />
      <div className="relative z-[1] flex justify-end shrink-0">
        <ArrowUpRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-500 transition-colors duration-200" />
      </div>
      <p className="relative z-[1] min-w-0 flex-1 text-sm font-semibold text-zinc-800 line-clamp-2 leading-snug">
        {entry.name}
      </p>
    </Link>
  );
});

type DotsProps = {
  indicatorWindow: number[];
  index: number;
  progress: number;
  brandColor: string;
  onSelect: (target: number) => void;
};

const RotatorDots = memo(function RotatorDots({
  indicatorWindow,
  index,
  progress,
  brandColor,
  onSelect,
}: DotsProps) {
  return (
    <div className="mt-4 flex justify-center">
      <div className="inline-flex items-center gap-2" role="tablist" aria-label="ตำแหน่งเมนูแนะนำ">
        {indicatorWindow.map((dotIndex) => {
          const isActive = dotIndex === index;

          return (
            <button
              key={dotIndex}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`รายการที่ ${dotIndex + 1}`}
              onClick={() => onSelect(dotIndex)}
              className="relative h-1.5 rounded-full overflow-hidden transition-[width,background-color] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:opacity-90"
              style={{
                width: isActive ? '1.75rem' : '0.375rem',
                backgroundColor: isActive ? `${brandColor}22` : `${brandColor}40`,
              }}
            >
              {isActive && (
                <span
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{
                    backgroundColor: brandColor,
                    width: `${progress * 100}%`,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
});

export default function ModuleRotator({ entries, brandColor }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [translateX, setTranslateX] = useState(0);
  const [withTransition, setWithTransition] = useState(false);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [trackLead, setTrackLead] = useState(0);
  const [trackBaseIndex, setTrackBaseIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(0);
  const [columnCount, setColumnCount] = useState(VISIBLE_COUNT);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideEpochRef = useRef(0);
  const pausedProgressRef = useRef(0);
  const progressRef = useRef(0);
  const indexRef = useRef(index);

  const count = entries.length;
  const stepPx = cardWidth > 0 ? cardWidth + CARD_GAP_PX : 0;

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    setIndex(0);
    setProgress(0);
    setTranslateX(0);
    setTrackLead(0);
    setTrackBaseIndex(0);
    setIsSliding(false);
    setWithTransition(false);
    pausedProgressRef.current = 0;
  }, [count]);

  const measureLayout = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const cols = getColumnCount(viewport.clientWidth);
    const gapTotal = CARD_GAP_PX * (cols - 1);
    setColumnCount(cols);
    setCardWidth((viewport.clientWidth - gapTotal) / cols);
  }, []);

  useEffect(() => {
    measureLayout();
    const viewport = viewportRef.current;
    if (!viewport) return;

    const ro = new ResizeObserver(measureLayout);
    ro.observe(viewport);
    window.addEventListener('resize', measureLayout);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureLayout);
    };
  }, [measureLayout]);

  const resetProgress = useCallback(() => {
    setProgress(0);
    pausedProgressRef.current = 0;
    slideEpochRef.current += 1;
  }, []);

  const canSlide = count > columnCount && stepPx > 0;

  const finishSlide = useCallback(() => {
    setWithTransition(false);
    setTranslateX(0);
    setTrackLead(0);
    setIsSliding(false);

    // The UI index is already updated at slide start; here we just
    // finalize the base index used for rendering the track window.
    setTrackBaseIndex(indexRef.current);
  }, [count, resetProgress, slideDir]);

  const runSlide = useCallback(
    (dir: 1 | -1) => {
      if (isSliding) return;

      if (!canSlide) {
        setSlideDir(dir);
        resetProgress();
        setIndex((prev) => (dir === 1 ? (prev + 1) % count : (prev - 1 + count) % count));
        setTrackBaseIndex((prev) => (dir === 1 ? (prev + 1) % count : (prev - 1 + count) % count));
        return;
      }

      setSlideDir(dir);
      setIsSliding(true);
      setWithTransition(false);
      // Keep the track window anchored to the old index while sliding,
      // but update the UI index immediately so the dots/labels stay in sync.
      const current = indexRef.current;
      setTrackBaseIndex(current);
      const nextIndex = dir === 1 ? (current + 1) % count : (current - 1 + count) % count;
      resetProgress();
      setIndex(nextIndex);

      if (dir === 1) {
        setTrackLead(0);
        setTranslateX(0);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setWithTransition(true);
            setTranslateX(-stepPx);
          });
        });
        return;
      }

      setTrackLead(-1);
      setTranslateX(-stepPx);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setWithTransition(true);
          setTranslateX(0);
        });
      });
    },
    [canSlide, count, isSliding, resetProgress, stepPx],
  );

  const handleTrackTransitionEnd = useCallback(
    (event: React.TransitionEvent<HTMLDivElement>) => {
      if (event.propertyName !== 'transform' || !isSliding) return;
      if (event.target !== trackRef.current) return;
      finishSlide();
    },
    [finishSlide, isSliding],
  );

  const goNext = useCallback(() => {
    runSlide(1);
  }, [runSlide]);

  const goPrev = useCallback(() => {
    runSlide(-1);
  }, [runSlide]);

  const goTo = useCallback(
    (target: number) => {
      const current = indexRef.current;
      if (target === current) return;

      resetProgress();

      const forward = (target - current + count) % count;
      const backward = (current - target + count) % count;

      if (forward === 1) {
        runSlide(1);
        return;
      }
      if (backward === 1) {
        runSlide(-1);
        return;
      }

      setTrackLead(0);
      setTranslateX(0);
      setIsSliding(false);
      setWithTransition(false);
      setIndex(target);
      setTrackBaseIndex(target);
    },
    [count, resetProgress, runSlide],
  );

  useEffect(() => {
    if (count <= 1 || paused || isSliding) return;

    const epoch = slideEpochRef.current;
    const startTime = performance.now();
    const startProgress = pausedProgressRef.current;

    let raf = 0;
    const loop = (now: number) => {
      if (slideEpochRef.current !== epoch) return;

      const elapsed = now - startTime;
      const next = Math.min(startProgress + elapsed / ROTATE_MS, 1);
      setProgress(next);

      if (next >= 1) {
        runSlide(1);
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [count, index, isSliding, paused, runSlide]);

  useEffect(() => {
    if (paused) {
      pausedProgressRef.current = progressRef.current;
    }
  }, [paused]);

  const indicatorWindow = useMemo(() => getIndicatorWindow(index, count), [index, count]);

  const trackStart = ((trackBaseIndex + trackLead) % count + count) % count;
  const trackLen = isSliding && canSlide
    ? Math.min(columnCount + 1, count)
    : Math.min(columnCount, count);

  const trackEntries = useMemo(
    () => Array.from({ length: trackLen }, (_, offset) => entries[(trackStart + offset) % count]),
    [count, entries, trackLen, trackStart],
  );

  if (count === 0) return null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-2xl border border-zinc-100 bg-white shadow-sm">
        <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-zinc-50">
          <p className="text-xs text-zinc-500">
            สลับทุก 10 วินาที · แสดง {VISIBLE_COUNT} รายการต่อรอบ
          </p>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              disabled={isSliding}
              className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-500 transition-colors duration-200 disabled:opacity-40"
              aria-label="ก่อนหน้า"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={isSliding}
              className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-500 transition-colors duration-200 disabled:opacity-40"
              aria-label="ถัดไป"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div ref={viewportRef} className="overflow-hidden px-3 sm:px-4 py-3 sm:py-4 min-h-[148px]">
          <div
            ref={trackRef}
            className={`flex will-change-transform ${cardWidth > 0 ? 'opacity-100' : 'opacity-0'}`}
            style={{
              gap: CARD_GAP_PX,
              transform: `translate3d(${translateX}px, 0, 0)`,
              transition: withTransition ? `transform ${SLIDE_MS}ms ${APPLE_EASE}` : 'none',
            }}
            onTransitionEnd={handleTrackTransitionEnd}
          >
            {cardWidth > 0 &&
              trackEntries.map((entry, slot) => {
                if (!entry) return null;
                return (
                  <RotatorCard
                    key={`${entry.id}-${trackStart}-${slot}`}
                    entry={entry}
                    brandColor={brandColor}
                    width={cardWidth}
                  />
                );
              })}
          </div>
        </div>
      </div>

      {count > 1 && (
        <RotatorDots
          indicatorWindow={indicatorWindow}
          index={index}
          progress={progress}
          brandColor={brandColor}
          onSelect={goTo}
        />
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-400 tabular-nums">
          เมนูทั้งหมด {count} รายการ · วนลูปอัตโนมัติ
        </p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-500 tabular-nums">
            ตำแหน่ง {index + 1} / {count}
          </span>
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-zinc-200 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors duration-200"
          >
            {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            {paused ? 'เล่นต่อ' : 'หยุดชั่วคราว'}
          </button>
        </div>
      </div>
    </div>
  );
}
