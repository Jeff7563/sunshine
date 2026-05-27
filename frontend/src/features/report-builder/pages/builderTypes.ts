import type { ReactNode } from 'react';

export type NumericEditableField = 'x' | 'y' | 'width' | 'height' | 'rotation' | 'fontSize' | 'strokeWidth';

export interface RibbonAction {
  key: string;
  title: string;
  label: string;
  icon: ReactNode;
  onClick: () => void | Promise<void>;
  disabled?: boolean;
  active?: boolean;
  shortcut?: string;
}
