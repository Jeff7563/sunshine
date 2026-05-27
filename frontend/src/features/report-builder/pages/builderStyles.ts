import type { CSSProperties } from 'react';

export const panelStyle: CSSProperties = {
  background: '#ffffff',
  border: '1px solid #d0d7e2',
  borderRadius: 0,
  padding: 10,
};

export const buttonStyle: CSSProperties = {
  border: '1px solid #c4ccd8',
  borderRadius: 0,
  background: '#ffffff',
  color: '#1f2a37',
  padding: '6px 8px',
  fontSize: 12,
  cursor: 'pointer',
};

export const activeButtonStyle: CSSProperties = {
  ...buttonStyle,
  background: '#e7eef8',
  borderColor: '#6a7fa1',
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
  border: '1px solid #c4ccd8',
  borderRadius: 0,
  padding: '6px 8px',
  fontSize: 12,
};

export const sectionTitleStyle: CSSProperties = {
  margin: '0 0 8px',
  fontSize: 13,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: 0.4,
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
  paddingLeft: 8,
  borderLeft: '1px solid #d4dbe6',
};

export const paperFrameStyle: CSSProperties = {
  border: '2px solid #5a6c86',
  background: '#ffffff',
  boxShadow: '0 10px 24px rgba(15, 23, 42, 0.16)',
};
