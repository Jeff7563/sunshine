export type ReportPageFormat =
  | 'A0'
  | 'A1'
  | 'A2'
  | 'A3'
  | 'A4'
  | 'A5'
  | 'A6'
  | 'Letter'
  | 'Legal'
  | 'Tabloid'
  | 'Custom';
export type ReportPresetPageFormat = Exclude<ReportPageFormat, 'Custom'>;
export type ReportPageOrientation = 'portrait' | 'landscape';
export type ReportTextListType = 'none' | 'bullet' | 'number' | 'check' | 'check-unchecked' | 'check-checked';
export type ReportTableRowType = 'detail' | 'header' | 'subtotal' | 'total';
export type ReportTableBorderPreset =
  | 'none'
  | 'all'
  | 'outside'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'topBottom'
  | 'topThickBottom';
export type ReportTableBorderLineStyle = 'solid' | 'dashed' | 'dotted';
export type ReportTableCellTextDirection = 'horizontal' | 'vertical' | 'rotate-up' | 'rotate-down';
export type ReportTableAutoFitMode = 'none' | 'contents' | 'window';

export interface ReportPageSettings {
  width: number;
  height: number;
  format: ReportPageFormat;
  orientation: ReportPageOrientation;
}

export interface ReportLayer {
  id: string;
  name: string;
  order: number;
  visible: boolean;
  locked: boolean;
}

export interface ReportGuides {
  vertical: number[];
  horizontal: number[];
}

interface ReportElementBase {
  id: string;
  layerId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface ReportRectElement extends ReportElementBase {
  type: 'rect';
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface ReportTextElement extends ReportElementBase {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  listType?: ReportTextListType;
  indentLevel?: number;
  showParagraphMarks?: boolean;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number;
  lineHeight?: number;
  letterSpacing?: number;
}

export interface ReportImageElement extends ReportElementBase {
  type: 'image';
  src: string;
  fit: 'cover' | 'contain' | 'fill';
}

export interface ReportTableElement extends ReportElementBase {
  type: 'table';
  borderPreset?: ReportTableBorderPreset;
  borderLineStyle?: ReportTableBorderLineStyle;
  borderMode?: 'full' | 'horizontal';
  strongHorizontalRules?: number[];
  strongRuleWidth?: number;
  rowTypes?: Record<string, ReportTableRowType>;
  repeatHeaderOnPrint?: boolean;
  rows: number;
  columns: number;
  cellData?: string[][];
  mergedCells?: Array<{
    row: number;
    col: number;
    rowSpan: number;
    colSpan: number;
  }>;
  cellFills?: Record<string, string>;
  cellBolds?: Record<string, boolean>;
  cellItalics?: Record<string, boolean>;
  cellUnderlines?: Record<string, boolean>;
  cellTextAligns?: Record<string, 'left' | 'center' | 'right'>;
  cellVerticalAligns?: Record<string, 'top' | 'middle' | 'bottom'>;
  cellTextDirections?: Record<string, ReportTableCellTextDirection>;
  columnWidths?: number[];
  rowHeights?: number[];
  showHeader: boolean;
  stroke: string;
  strokeWidth: number;
  headerFill: string;
  cellFill: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  // Word-style table features
  autoFitMode?: ReportTableAutoFitMode;
  stickyHeaderRows?: number; // Number of header rows to repeat
  allowCellOverflow?: boolean; // Whether text can overflow to next cell
}

export type ReportElement = ReportRectElement | ReportTextElement | ReportImageElement | ReportTableElement;

export interface ReportDocumentSchema {
  version: 1;
  settings: ReportPageSettings;
  layers: ReportLayer[];
  elements: ReportElement[];
  guides: ReportGuides;
}

export interface ReportWorkspacePage {
  id: string;
  name: string;
  schema: ReportDocumentSchema;
}

export interface ReportWorkspaceSchema {
  version: 1;
  pages: ReportWorkspacePage[];
}

export const REPORT_PAGE_PRESETS: Record<ReportPresetPageFormat, Record<ReportPageOrientation, { width: number; height: number }>> = {
  A0: {
    portrait: { width: 3179, height: 4494 },
    landscape: { width: 4494, height: 3179 },
  },
  A1: {
    portrait: { width: 2245, height: 3179 },
    landscape: { width: 3179, height: 2245 },
  },
  A2: {
    portrait: { width: 1587, height: 2245 },
    landscape: { width: 2245, height: 1587 },
  },
  A3: {
    portrait: { width: 1123, height: 1587 },
    landscape: { width: 1587, height: 1123 },
  },
  A4: {
    portrait: { width: 794, height: 1123 },
    landscape: { width: 1123, height: 794 },
  },
  A5: {
    portrait: { width: 559, height: 794 },
    landscape: { width: 794, height: 559 },
  },
  A6: {
    portrait: { width: 397, height: 559 },
    landscape: { width: 559, height: 397 },
  },
  Letter: {
    portrait: { width: 816, height: 1056 },
    landscape: { width: 1056, height: 816 },
  },
  Legal: {
    portrait: { width: 816, height: 1344 },
    landscape: { width: 1344, height: 816 },
  },
  Tabloid: {
    portrait: { width: 1056, height: 1632 },
    landscape: { width: 1632, height: 1056 },
  },
};

export const DEFAULT_REPORT_SETTINGS: ReportPageSettings = {
  width: 794,
  height: 1123,
  format: 'A4',
  orientation: 'portrait',
};

/** ชื่อ field เชิงตัวเลขของ report element ที่แก้ค่าได้ (ตำแหน่ง/ขนาด/หมุน/เส้น/ฟอนต์) */
export type NumericEditableField =
  | 'x'
  | 'y'
  | 'width'
  | 'height'
  | 'rotation'
  | 'fontSize'
  | 'strokeWidth';
