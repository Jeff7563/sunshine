import type { CSSProperties, ReactNode } from 'react';

export type RibbonDensity = 'compact' | 'comfy';

export const ribbonIconGridStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 6,
  marginTop: 0,
};

const ribbonIconButtonBaseStyle: CSSProperties = {
  border: '1px solid #c4ccd8',
  background: '#ffffff',
  color: '#1f2a37',
  display: 'grid',
  placeItems: 'center',
  gap: 2,
  cursor: 'pointer',
  padding: '4px 6px',
  minWidth: 46,
};

const getRibbonIconButtonStyle = (density: RibbonDensity, active?: boolean): CSSProperties => ({
  ...ribbonIconButtonBaseStyle,
  minHeight: density === 'compact' ? 36 : 44,
  ...(active ? { background: '#e7eef8', borderColor: '#6a7fa1' } : null),
});

const ribbonIconLabelStyle: CSSProperties = {
  fontSize: 10,
  lineHeight: 1,
};

interface RibbonIconButtonProps {
  title: string;
  label: string;
  icon: ReactNode;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  active?: boolean;
  density: RibbonDensity;
}

const RibbonIconButton = ({ title, label, icon, onClick, disabled, active, density }: RibbonIconButtonProps) => (
  <button
    style={getRibbonIconButtonStyle(density, active)}
    title={title}
    aria-label={title}
    onClick={onClick}
    disabled={disabled}
  >
    {icon}
    <span style={ribbonIconLabelStyle}>{label}</span>
  </button>
);

export default RibbonIconButton;
