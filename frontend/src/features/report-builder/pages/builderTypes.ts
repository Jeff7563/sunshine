import type { ReactNode } from 'react';

export type { NumericEditableField } from '@/regionAPI/report-builder/types/schema';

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
