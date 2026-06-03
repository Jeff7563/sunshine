import type { CSSProperties } from 'react';

export const panelStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid #cfd6e2',
  borderRadius: 2,
  padding: 10,
};

export const buttonStyle: CSSProperties = {
  border: '1px solid #bfc8d6',
  borderRadius: 2,
  background: 'linear-gradient(180deg, #ffffff 0%, #f0f4fa 100%)',
  color: '#1f2a37',
  padding: '6px 8px',
  fontSize: 12,
  fontWeight: 500,
  cursor: 'pointer',
};

export const activeButtonStyle: CSSProperties = {
  ...buttonStyle,
  background: '#e7eef8',
  border: '1px solid #7e96bb',
  color: '#1b2e4e',
};

export const iconButtonStyle: CSSProperties = {
  ...buttonStyle,
  minWidth: 32,
  padding: '6px 6px',
  textAlign: 'center',
  fontSize: 14,
  lineHeight: 1,
};

export const inputStyle: CSSProperties = {
  width: '100%',
  border: '1px solid #c3ccd8',
  borderRadius: 2,
  padding: '6px 8px',
  fontSize: 12,
  background: '#ffffff',
  color: '#1f2a37',
};

export const sectionTitleStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: 13,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
  color: '#334155',
};

export const ribbonTabStyle: CSSProperties = {
  ...buttonStyle,
  border: 'none',
  borderBottom: '2px solid transparent',
  background: 'transparent',
  padding: '8px 10px',
  fontWeight: 600,
};

export const ribbonTabActiveStyle: CSSProperties = {
  ...ribbonTabStyle,
  borderBottom: '2px solid #0a84ff',
  color: '#0a5bb8',
};

export const ribbonGroupStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 6,
  paddingLeft: 10,
  borderLeft: '1px solid #d8dee8',
};

export const paperFrameStyle: CSSProperties = {
  border: '1px solid #8ea1bc',
  borderRadius: 2,
  background: '#ffffff',
  boxShadow: '0 10px 24px rgba(15, 23, 42, 0.14)',
};
