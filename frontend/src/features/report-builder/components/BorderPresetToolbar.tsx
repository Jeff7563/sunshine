import type { CSSProperties } from 'react';
import type { ReportTableBorderPreset } from '../types/schema';
import { inputStyle } from '../pages/builderStyles';

interface BorderPresetToolbarProps {
  selectedPreset: ReportTableBorderPreset;
  onSelect: (preset: ReportTableBorderPreset) => void;
}

const borderButtons: Array<{ preset: ReportTableBorderPreset; title: string }> = [
  { preset: 'none', title: 'No Border' },
  { preset: 'all', title: 'All Borders' },
  { preset: 'outside', title: 'Outside Borders' },
  { preset: 'topThickBottom', title: 'Top and Thick Bottom Border' },
  { preset: 'top', title: 'Top Border' },
  { preset: 'bottom', title: 'Bottom Border' },
  { preset: 'left', title: 'Left Border' },
  { preset: 'right', title: 'Right Border' },
  { preset: 'topBottom', title: 'Top and Bottom Border' },
];

const iconGridStyle: CSSProperties = {
  width: 16,
  height: 16,
  border: '1px solid #8a97ab',
  position: 'relative',
  boxSizing: 'border-box',
};

const makeIcon = (preset: ReportTableBorderPreset) => {
  if (preset === 'none') {
    return <span style={{ fontSize: 11, color: '#6a778b', fontWeight: 700 }}>X</span>;
  }

  const top = ['all', 'outside', 'top', 'topBottom', 'topThickBottom'].includes(preset);
  const bottom = ['all', 'outside', 'bottom', 'topBottom', 'topThickBottom'].includes(preset);
  const left = ['all', 'outside', 'left'].includes(preset);
  const right = ['all', 'outside', 'right'].includes(preset);
  const inner = preset === 'all';

  return (
    <span style={iconGridStyle}>
      {top ? <span style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, background: '#2f3b4f' }} /> : null}
      {bottom ? <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: preset === 'topThickBottom' ? 2 : 1, background: '#2f3b4f' }} /> : null}
      {left ? <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 1, background: '#2f3b4f' }} /> : null}
      {right ? <span style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 1, background: '#2f3b4f' }} /> : null}
      {inner ? (
        <>
          <span style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: '#8a97ab', transform: 'translateX(-0.5px)' }} />
          <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: '#8a97ab', transform: 'translateY(-0.5px)' }} />
        </>
      ) : null}
    </span>
  );
};

const BorderPresetToolbar = ({ selectedPreset, onSelect }: BorderPresetToolbarProps) => {
  const iconButtonStyle = {
    ...inputStyle,
    height: 30,
    padding: 4,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    background: '#fff',
  } as const;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 6 }}>
      {borderButtons.map((item) => {
        const active = selectedPreset === item.preset;
        return (
          <button
            key={item.preset}
            type="button"
            style={{
              ...iconButtonStyle,
              border: active ? '1px solid #2f80ed' : '1px solid #cfd7e3',
              boxShadow: active ? '0 0 0 1px #2f80ed inset' : 'none',
            }}
            title={item.title}
            onClick={() => onSelect(item.preset)}
          >
            {makeIcon(item.preset)}
          </button>
        );
      })}
    </div>
  );
};

export default BorderPresetToolbar;
