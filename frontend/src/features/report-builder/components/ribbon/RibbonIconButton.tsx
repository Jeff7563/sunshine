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
  border: '1px solid #bfc8d6',
  background: 'linear-gradient(180deg, #ffffff 0%, #f0f4fa 100%)',
  color: '#1f2a37',
  display: 'grid',
  placeItems: 'center',
  gap: 2,
  cursor: 'pointer',
  padding: '4px 6px',
  minWidth: 46,
  borderRadius: 2,
};

const getRibbonIconButtonStyle = (density: RibbonDensity, active?: boolean): CSSProperties => ({
  ...ribbonIconButtonBaseStyle,
  minHeight: density === 'compact' ? 36 : 44,
  ...(active ? {
    background: '#e7eef8',
    border: '1px solid #7e96bb',
    color: '#1b2e4e',
  } : null),
});

const ribbonIconLabelStyle: CSSProperties = {
  fontSize: 10,
  lineHeight: 1,
  fontWeight: 500,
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
