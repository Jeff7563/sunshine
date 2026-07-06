export type TableCellData = string[][];
export interface TableRange {
  startRow: number;
  startColumn: number;
  endRow: number;
  endColumn: number;
}

const MIN_TRACK_SIZE = 24;

const clampTrackSize = (value: number): number => {
  if (!Number.isFinite(value)) {
    return MIN_TRACK_SIZE;
  }
  return Math.max(MIN_TRACK_SIZE, Math.round(value));
};

const scaleTracksToTotal = (tracks: number[], total: number, count: number): number[] => {
  if (count <= 0) {
    return [];
  }

  const safeTotal = Math.max(MIN_TRACK_SIZE * count, Math.round(total));
  const normalized = Array.from({ length: count }, (_, index) => clampTrackSize(tracks[index] ?? safeTotal / count));
  const currentTotal = normalized.reduce((sum, size) => sum + size, 0);
  if (currentTotal <= 0) {
    return Array.from({ length: count }, () => Math.round(safeTotal / count));
  }

  const scaled = normalized.map((size) => clampTrackSize((size / currentTotal) * safeTotal));
  const scaledTotal = scaled.reduce((sum, size) => sum + size, 0);
  const delta = safeTotal - scaledTotal;
  scaled[scaled.length - 1] = clampTrackSize((scaled[scaled.length - 1] ?? MIN_TRACK_SIZE) + delta);
  return scaled;
};

export const normalizeTrackSizes = (
  sizes: number[] | undefined,
  count: number,
  total: number,
): number[] => {
  return scaleTracksToTotal(sizes ?? [], Math.max(total, count * MIN_TRACK_SIZE), Math.max(1, count));
};

export const getTrackOffsets = (sizes: number[]): number[] => {
  const offsets: number[] = [0];
  sizes.forEach((size) => {
    offsets.push((offsets[offsets.length - 1] ?? 0) + size);
  });
  return offsets;
};

export const normalizeTableLayout = (
  rows: number,
  columns: number,
  width: number,
  height: number,
  columnWidths?: number[],
  rowHeights?: number[],
): { rows: number; columns: number; width: number; height: number; columnWidths: number[]; rowHeights: number[] } => {
  const safeRows = Math.max(1, Math.floor(rows));
  const safeColumns = Math.max(1, Math.floor(columns));
  const safeWidth = Math.max(MIN_TRACK_SIZE * safeColumns, Math.round(width));
  const safeHeight = Math.max(MIN_TRACK_SIZE * safeRows, Math.round(height));

  return {
    rows: safeRows,
    columns: safeColumns,
    width: safeWidth,
    height: safeHeight,
    columnWidths: normalizeTrackSizes(columnWidths, safeColumns, safeWidth),
    rowHeights: normalizeTrackSizes(rowHeights, safeRows, safeHeight),
  };
};

export const normalizeTableRange = (
  range: TableRange,
  rows: number,
  columns: number,
): TableRange => {
  const maxRow = Math.max(0, rows - 1);
  const maxColumn = Math.max(0, columns - 1);
  const startRow = Math.min(maxRow, Math.max(0, Math.min(range.startRow, range.endRow)));
  const endRow = Math.min(maxRow, Math.max(0, Math.max(range.startRow, range.endRow)));
  const startColumn = Math.min(maxColumn, Math.max(0, Math.min(range.startColumn, range.endColumn)));
  const endColumn = Math.min(maxColumn, Math.max(0, Math.max(range.startColumn, range.endColumn)));

  return { startRow, startColumn, endRow, endColumn };
};

export const getCellRangeText = (
  cellData: TableCellData | undefined,
  range: TableRange,
  rows: number,
  columns: number,
): string => {
  const normalized = normalizeTableCellData(cellData, rows, columns);
  const safeRange = normalizeTableRange(range, rows, columns);
  const lines: string[] = [];

  for (let rowIndex = safeRange.startRow; rowIndex <= safeRange.endRow; rowIndex += 1) {
    const row: string[] = [];
    for (let columnIndex = safeRange.startColumn; columnIndex <= safeRange.endColumn; columnIndex += 1) {
      row.push(normalized[rowIndex]?.[columnIndex] ?? '');
    }
    lines.push(row.join('\t'));
  }

  return lines.join('\n');
};

export const applyCellRangeText = (
  cellData: TableCellData | undefined,
  startRow: number,
  startColumn: number,
  raw: string,
  rows: number,
  columns: number,
): { rows: number; columns: number; cellData: TableCellData } => {
  const seed = normalizeTableCellData(cellData, rows, columns);
  const parsed = parseTsvToTableData(raw);
  const wantedRows = Math.max(rows, startRow + parsed.rows);
  const wantedColumns = Math.max(columns, startColumn + parsed.columns);
  const next = normalizeTableCellData(seed, wantedRows, wantedColumns);

  for (let rowIndex = 0; rowIndex < parsed.rows; rowIndex += 1) {
    const row = next[startRow + rowIndex];
    if (row) {
      for (let columnIndex = 0; columnIndex < parsed.columns; columnIndex += 1) {
        row[startColumn + columnIndex] = parsed.cellData[rowIndex]?.[columnIndex] ?? '';
      }
    }
  }

  return { rows: wantedRows, columns: wantedColumns, cellData: next };
};

export const sortTableDataByColumn = (
  cellData: TableCellData | undefined,
  rows: number,
  columns: number,
  columnIndex: number,
  direction: 'asc' | 'desc',
  keepHeader: boolean,
): TableCellData => {
  const normalized = normalizeTableCellData(cellData, rows, columns);
  const headerRows = keepHeader ? normalized.slice(0, 1) : [];
  const bodyRows = normalized.slice(keepHeader ? 1 : 0);
  const factor = direction === 'desc' ? -1 : 1;

  const sortedBody = [...bodyRows].sort((left, right) => {
    const leftValue = left[columnIndex] ?? '';
    const rightValue = right[columnIndex] ?? '';
    return leftValue.localeCompare(rightValue, undefined, { numeric: true, sensitivity: 'base' }) * factor;
  });

  return [...headerRows, ...sortedBody];
};

export const filterTableDataByColumn = (
  cellData: TableCellData | undefined,
  rows: number,
  columns: number,
  columnIndex: number,
  query: string,
  keepHeader: boolean,
): TableCellData => {
  const normalized = normalizeTableCellData(cellData, rows, columns);
  const headerRows = keepHeader ? normalized.slice(0, 1) : [];
  const bodyRows = normalized.slice(keepHeader ? 1 : 0);
  const needle = query.trim().toLocaleLowerCase();

  if (!needle) {
    return normalized;
  }

  const filteredBody = bodyRows.filter((row) => (row[columnIndex] ?? '').toLocaleLowerCase().includes(needle));
  return [...headerRows, ...filteredBody];
};

export const normalizeTableCellData = (
  cellData: TableCellData | undefined,
  rows: number,
  columns: number,
): TableCellData => {
  const safeRows = Math.max(1, Math.floor(rows));
  const safeColumns = Math.max(1, Math.floor(columns));

  return Array.from({ length: safeRows }, (_, rowIndex) =>
    Array.from({ length: safeColumns }, (_, colIndex) => cellData?.[rowIndex]?.[colIndex] ?? ''),
  );
};

export const tableCellDataToTsv = (
  cellData: TableCellData | undefined,
  rows: number,
  columns: number,
): string => {
  const normalized = normalizeTableCellData(cellData, rows, columns);
  return normalized.map((row) => row.join('\t')).join('\n');
};

export const parseTsvToTableData = (raw: string): { rows: number; columns: number; cellData: TableCellData } => {
  const lines = raw.replace(/\r/g, '').split('\n');
  const rows = Math.max(1, lines.length);
  const parsed = lines.map((line) => line.split('\t'));
  const columns = Math.max(1, parsed.reduce((max, row) => Math.max(max, row.length), 0));

  const cellData = Array.from({ length: rows }, (_, rowIndex) =>
    Array.from({ length: columns }, (_, colIndex) => parsed[rowIndex]?.[colIndex] ?? ''),
  );

  return { rows, columns, cellData };
};
