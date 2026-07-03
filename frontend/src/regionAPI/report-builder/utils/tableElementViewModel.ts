import type { ReportTableElement } from '@/regionAPI/report-builder/types/schema';
import {
  buildTableStrongRows,
  getTableBorderDash,
  getTableBorderFlags,
  getTableStrokeWidths,
  resolveTableBorderLineStyle,
  resolveTableBorderPreset,
} from './tableBorderPresets';
import { getTrackOffsets, normalizeTableCellData, normalizeTableLayout } from './tableUtils';

export interface NormalizedMergedCell {
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
}

export interface ReportTableViewModel {
  borderPreset: ReturnType<typeof resolveTableBorderPreset>;
  borderLineStyle: ReturnType<typeof resolveTableBorderLineStyle>;
  borderDash: ReturnType<typeof getTableBorderDash>;
  baseStrokeWidth: number;
  strongRuleWidth: number;
  thickBottomWidth: number;
  strongRows: Set<number>;
  borderFlags: ReturnType<typeof getTableBorderFlags>;
  rows: number;
  columns: number;
  columnWidths: number[];
  rowHeights: number[];
  width: number;
  height: number;
  columnOffsets: number[];
  rowOffsets: number[];
  headerHeight: number;
  cellData: string[][];
  cellFills: Record<string, string>;
  cellBolds: Record<string, boolean>;
  cellItalics: Record<string, boolean>;
  cellUnderlines: Record<string, boolean>;
  cellTextAligns: Record<string, 'left' | 'center' | 'right'>;
  cellVerticalAligns: Record<string, 'top' | 'middle' | 'bottom'>;
  mergedCells: NormalizedMergedCell[];
}

const normalizeMergedCells = (element: ReportTableElement, rows: number, columns: number): NormalizedMergedCell[] => {
  return (element.mergedCells ?? [])
    .filter((cell) => cell.rowSpan > 1 || cell.colSpan > 1)
    .map((cell) => {
      const row = Math.max(0, Math.min(rows - 1, Math.floor(cell.row)));
      const col = Math.max(0, Math.min(columns - 1, Math.floor(cell.col)));
      const maxRowSpan = rows - row;
      const maxColSpan = columns - col;
      const rowSpan = Math.max(1, Math.min(maxRowSpan, Math.floor(cell.rowSpan)));
      const colSpan = Math.max(1, Math.min(maxColSpan, Math.floor(cell.colSpan)));

      return { row, col, rowSpan, colSpan };
    });
};

export const getTableStyleKey = (row: number, col: number): string => `${row}:${col}`;

export const getCoveringMergedCell = (
  mergedCells: NormalizedMergedCell[],
  rowIndex: number,
  colIndex: number,
): NormalizedMergedCell | undefined => {
  return mergedCells.find((merge) => (
    rowIndex >= merge.row
    && rowIndex < merge.row + merge.rowSpan
    && colIndex >= merge.col
    && colIndex < merge.col + merge.colSpan
  ));
};

export const createReportTableViewModel = (element: ReportTableElement): ReportTableViewModel => {
  const borderPreset = resolveTableBorderPreset(element);
  const borderLineStyle = resolveTableBorderLineStyle(element);
  const borderDash = getTableBorderDash(borderLineStyle);
  const { baseStrokeWidth, strongRuleWidth, thickBottomWidth } = getTableStrokeWidths(element);
  const strongRows = buildTableStrongRows(element);
  const borderFlags = getTableBorderFlags(borderPreset);
  const tableLayout = normalizeTableLayout(
    element.rows,
    element.columns,
    element.width,
    element.height,
    element.columnWidths,
    element.rowHeights,
  );
  const { rows, columns, columnWidths, rowHeights, width, height } = tableLayout;
  const columnOffsets = getTrackOffsets(columnWidths);
  const rowOffsets = getTrackOffsets(rowHeights);
  const mergedCells = normalizeMergedCells(element, rows, columns);

  return {
    borderPreset,
    borderLineStyle,
    borderDash,
    baseStrokeWidth,
    strongRuleWidth,
    thickBottomWidth,
    strongRows,
    borderFlags,
    rows,
    columns,
    columnWidths,
    rowHeights,
    width,
    height,
    columnOffsets,
    rowOffsets,
    headerHeight: element.showHeader ? rowHeights[0] ?? 0 : 0,
    cellData: normalizeTableCellData(element.cellData, rows, columns),
    cellFills: element.cellFills ?? {},
    cellBolds: element.cellBolds ?? {},
    cellItalics: element.cellItalics ?? {},
    cellUnderlines: element.cellUnderlines ?? {},
    cellTextAligns: element.cellTextAligns ?? {},
    cellVerticalAligns: element.cellVerticalAligns ?? {},
    mergedCells,
  };
};