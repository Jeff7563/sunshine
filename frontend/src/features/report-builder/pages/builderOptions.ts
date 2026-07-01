import type { ReportPresetPageFormat } from '@/regionAPI/report-builder/types/schema';

export const TEXT_FONT_OPTIONS = [
  'Tahoma',
  'Arial',
  'Verdana',
  'Segoe UI',
  'Times New Roman',
  'Georgia',
  'Trebuchet MS',
  'Helvetica',
  'Noto Sans Thai',
  'Sarabun',
  'Kanit',
  'Prompt',
  'Mitr',
  'IBM Plex Sans Thai',
];

export const PAGE_FORMAT_OPTIONS: ReportPresetPageFormat[] = [
  'A0',
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  'A6',
  'Letter',
  'Legal',
  'Tabloid',
];

export const ZOOM_LEVELS = [50, 75, 100, 125, 150];
export const PX_PER_CM = 96 / 2.54;
