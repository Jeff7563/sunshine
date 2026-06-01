import { useMemo, type CSSProperties } from 'react';

const rulerBaseStyle: CSSProperties = {
  position: 'absolute',
  background: '#f0f3f8',
  border: '1px solid #d0d7e2',
  overflow: 'hidden',
  pointerEvents: 'none',
};

export const RulerHorizontal = ({ width }: { width: number }) => {
  const marks = useMemo(() => {
    const list: number[] = [];
    for (let value = 0; value <= width; value += 50) {
      list.push(value);
    }
    return list;
  }, [width]);

  return (
    <div style={{ ...rulerBaseStyle, top: 0, left: 24, width, height: 24 }}>
      {marks.map((value) => (
        <div key={`ruler-h-${value}`} style={{ position: 'absolute', left: value, top: 0, height: '100%', width: 1, background: '#afb9c8' }}>
          <span style={{ position: 'absolute', left: 2, top: 4, fontSize: 9, color: '#4b5a70' }}>{value}</span>
        </div>
      ))}
    </div>
  );
};

export const RulerVertical = ({ height }: { height: number }) => {
  const marks = useMemo(() => {
    const list: number[] = [];
    for (let value = 0; value <= height; value += 50) {
      list.push(value);
    }
    return list;
  }, [height]);

  return (
    <div style={{ ...rulerBaseStyle, top: 24, left: 0, width: 24, height }}>
      {marks.map((value) => (
        <div key={`ruler-v-${value}`} style={{ position: 'absolute', top: value, left: 0, width: '100%', height: 1, background: '#afb9c8' }}>
          <span style={{ position: 'absolute', top: -4, left: 2, fontSize: 9, color: '#4b5a70' }}>{value}</span>
        </div>
      ))}
    </div>
  );
};
// push 