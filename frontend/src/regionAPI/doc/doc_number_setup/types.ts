export type Separator = '-' | '/' | '.' | '';

export interface DocumentItem {
  id: number;
  group: string;
  label: string;
  code: string;
  description: string;
  run: boolean;
}

export type DocumentCode = DocumentItem;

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
  color: string;
}

export type TabId = string;

export interface TabItem {
  id: TabId;
  label: string;
  icon: import('react').ComponentType<{ size?: number }>;
}
