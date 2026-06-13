import type { IconType } from 'react-icons';

export type TabId =
  | 'transfer'
  | 'car-reg'
  | 'stock'
  | 'fine'
  | 'cashier'
  | 'law'
  | 'interest'
  | 'sales'
  | 'receipt'
  | 'tax'
  | 'debt';

export type Separator = '-' | '/' | '.' | '';

export type SegmentColorClass =
  | 'bg-blue-100 text-blue-700 border-blue-300'
  | 'bg-primary-100 text-primary-500 border-primary-300'
  | 'bg-purple-100 text-purple-700 border-purple-300'
  | 'bg-teal-100 text-teal-700 border-teal-300'
  | 'bg-green-100 text-green-700 border-green-300';

export interface DocumentCode {
  id: number;
  label: string;
  code: string;
  run: boolean;
}

export type DocumentCodesByTab = Record<TabId, DocumentCode[]>;

export interface TabItem {
  id: TabId;
  label: string;
  icon: IconType;
}

export interface FormatConfig {
  branchCode: string;
  separator: Separator;
  yearFormat: '2' | '4';
  runningDigits: 4 | 5;
  includeMonth: boolean;
}

export interface Segment {
  label: string;
  value: string;
  color: SegmentColorClass;
}
