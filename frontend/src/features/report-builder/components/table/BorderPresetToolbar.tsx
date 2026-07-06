import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { ReportTableBorderPreset } from '@/regionAPI/report-builder/types/schema';
import { inputStyle } from '../../pages/builderStyles';

interface BorderPresetToolbarProps {
  selectedPreset: ReportTableBorderPreset;
  onSelect: (preset: ReportTableBorderPreset) => void;
}

const borderButtons: Array<{ preset: ReportTableBorderPreset; title: string; label: string }> = [
  { preset: 'none', title: 'No Border', label: 'No Border' },
  { preset: 'all', title: 'All Borders', label: 'All Borders' },
  { preset: 'outside', title: 'Outside Borders', label: 'Outside Borders' },
  { preset: 'topThickBottom', title: 'Top and Thick Bottom Border', label: 'Top + Thick Bottom' },
  { preset: 'top', title: 'Top Border', label: 'Top Border' },
  { preset: 'bottom', title: 'Bottom Border', label: 'Bottom Border' },
  { preset: 'left', title: 'Left Border', label: 'Left Border' },
  { preset: 'right', title: 'Right Border', label: 'Right Border' },
  { preset: 'topBottom', title: 'Top and Bottom Border', label: 'Top + Bottom' },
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

const getButtonLabel = (preset: ReportTableBorderPreset) => {
  const item = borderButtons.find((button) => button.preset === preset);
  return item?.label ?? 'All Borders';
};

interface MenuPosition {
  left: number;
  top: number;
  width: number;
}

const BorderPresetToolbar = ({ selectedPreset, onSelect }: BorderPresetToolbarProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);

  const updateMenuPosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 260;
    const menuHeightEstimate = 340;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    const left = Math.min(
      Math.max(8, rect.left),
      Math.max(8, viewportWidth - menuWidth - 8),
    );

    const hasRoomBelow = rect.bottom + 6 + menuHeightEstimate <= viewportHeight - 8;
    const top = hasRoomBelow
      ? rect.bottom + 6
      : Math.max(8, rect.top - menuHeightEstimate - 6);

    setMenuPosition({ left, top, width: menuWidth });
  };

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current) {
        return;
      }

      if (menuRef.current?.contains(event.target as Node)) {
        return;
      }

      if (!rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    updateMenuPosition();

    const reposition = () => updateMenuPosition();
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);

    return () => {
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open]);

  const selectedItem = borderButtons.find((item) => item.preset === selectedPreset) ?? borderButtons[1];

  const triggerStyle = {
    ...inputStyle,
    minWidth: 170,
    height: 32,
    padding: '4px 8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    background: '#fff',
  } as const;

  const menuItemStyle = {
    width: '100%',
    border: 'none',
    background: '#fff',
    padding: '6px 8px',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    cursor: 'pointer',
    textAlign: 'left',
  } as const;

  return (
    <div ref={rootRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        ref={triggerRef}
        type="button"
        style={{
          ...triggerStyle,
          border: '1px solid #cfd7e3',
          boxShadow: open ? '0 0 0 1px #2f80ed inset' : 'none',
        }}
        title="Border settings"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {makeIcon(selectedPreset)}
          <span style={{ fontSize: 11, color: '#334155' }}>{selectedItem.label}</span>
        </span>
        <span style={{ fontSize: 10, color: '#6a778b' }}>▾</span>
      </button>

      {open && menuPosition ? createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={{
            position: 'fixed',
            zIndex: 2000,
            top: menuPosition.top,
            left: menuPosition.left,
            width: menuPosition.width,
            maxHeight: 'min(380px, calc(100vh - 16px))',
            overflowY: 'auto',
            border: '1px solid #cfd7e3',
            borderRadius: 8,
            background: '#fff',
            boxShadow: '0 12px 24px rgba(15, 23, 42, 0.14)',
            padding: 6,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: '#526075', padding: '4px 8px 8px' }}>Border Settings</div>
          <div style={{ display: 'grid', gap: 2 }}>
            {borderButtons.map((item) => {
              const active = selectedPreset === item.preset;
              return (
                <button
                  key={item.preset}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  style={{
                    ...menuItemStyle,
                    background: active ? '#eef5ff' : '#fff',
                    borderRadius: 6,
                  }}
                  title={item.title}
                  onClick={() => {
                    onSelect(item.preset);
                    setOpen(false);
                  }}
                >
                  {makeIcon(item.preset)}
                  <span style={{ fontSize: 11, color: '#1f2a37' }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>,
        document.body,
      ) : null}
    </div>
  );
};

export default BorderPresetToolbar;
