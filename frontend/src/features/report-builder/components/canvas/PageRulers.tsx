import { useMemo, type CSSProperties, type MouseEvent } from 'react';

const rulerBaseStyle: CSSProperties = {
  position: 'absolute',
  background: '#f0f3f8',
  border: '1px solid #d0d7e2',
  overflow: 'hidden',
  pointerEvents: 'auto',
};

interface RulerHorizontalProps {
  width: number;
  onStartGuideDrag?: (value: number) => void;
}

interface RulerVerticalProps {
  height: number;
  onStartGuideDrag?: (value: number) => void;
}

export const RulerHorizontal = ({ width, onStartGuideDrag }: RulerHorizontalProps) => {
  const marks = useMemo(() => {
    const list: number[] = [];
    for (let value = 0; value <= width; value += 50) {
      list.push(value);
    }
    return list;
  }, [width]);

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (typeof onStartGuideDrag !== 'function') {
      return;
    }
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    onStartGuideDrag(Math.max(0, Math.min(width, Math.round(event.clientX - rect.left))));
  };

  return (
    <div
      style={{ ...rulerBaseStyle, top: 0, left: 24, width, height: 24, cursor: 'col-resize' }}
      onMouseDown={handleMouseDown}
      title="Drag to create a vertical guide"
    >
      {marks.map((value) => (
        <div key={`ruler-h-${value}`} style={{ position: 'absolute', left: value, top: 0, height: '100%', width: 1, background: '#afb9c8' }}>
          <span style={{ position: 'absolute', left: 2, top: 4, fontSize: 9, color: '#4b5a70' }}>{value}</span>
        </div>
      ))}
    </div>
  );
};

export const RulerVertical = ({ height, onStartGuideDrag }: RulerVerticalProps) => {
  const marks = useMemo(() => {
    const list: number[] = [];
    for (let value = 0; value <= height; value += 50) {
      list.push(value);
    }
    return list;
  }, [height]);

  const handleMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (typeof onStartGuideDrag !== 'function') {
      return;
    }
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    onStartGuideDrag(Math.max(0, Math.min(height, Math.round(event.clientY - rect.top))));
  };

  return (
    <div
      style={{ ...rulerBaseStyle, top: 24, left: 0, width: 24, height, cursor: 'row-resize' }}
      onMouseDown={handleMouseDown}
      title="Drag to create a horizontal guide"
    >
      {marks.map((value) => (
        <div key={`ruler-v-${value}`} style={{ position: 'absolute', top: value, left: 0, width: '100%', height: 1, background: '#afb9c8' }}>
          <span style={{ position: 'absolute', top: -4, left: 2, fontSize: 9, color: '#4b5a70' }}>{value}</span>
        </div>
      ))}
    </div>
  );
};