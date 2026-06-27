export type Separator = '-' | '/' | '.' | '';

export interface DocumentItem {
  id: number;
  group: string;
  label: string;
  code: string;
  description: string;
  run: boolean;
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
  color: string;
}
