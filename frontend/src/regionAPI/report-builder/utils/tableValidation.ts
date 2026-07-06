/**
 * Table Validation utilities for data loss prevention
 * Validates table operations to prevent accidental data loss
 */

import type { ReportTableElement } from '@/regionAPI/report-builder/types/schema';
import { normalizeTableCellData } from './tableUtils';

const TABLE_DATA_LOSS_WARNING = 'Cannot reduce table/cell size because it contains data. Please clear the contents first.';

/**
 * Check if a cell has meaningful content
 */
const cellHasContent = (value: string): boolean => {
  if (!value || typeof value !== 'string') {
    return false;
  }
  // Check for non-whitespace content
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return false;
  }
  // Check if it's a formula (starts with =)
  if (trimmed.startsWith('=')) {
    return true;
  }
  // Check for any non-whitespace characters
  return /\S/.test(trimmed);
};

/**
 * Check if cells in a specific range have content
 */
export const cellsInRangeHaveContent = (
  element: ReportTableElement,
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number
): boolean => {
  const cellData = normalizeTableCellData(element.cellData, element.rows, element.columns);

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      if (cellHasContent(cellData[row]?.[col] ?? '')) {
        return true;
      }
    }
  }
  return false;
};

/**
 * Check if cells to be removed have content (for table downsize)
 */
export const cellsToBeRemovedHaveContent = (
  element: ReportTableElement,
  newRows: number,
  newColumns: number
): boolean => {
  const currentRows = element.rows;
  const currentColumns = element.columns;

  // If we're reducing rows, check if removed rows have content
  if (newRows < currentRows) {
    if (cellsInRangeHaveContent(element, newRows, 0, currentRows - 1, currentColumns - 1)) {
      return true;
    }
  }

  // If we're reducing columns, check if removed columns have content
  if (newColumns < currentColumns) {
    if (cellsInRangeHaveContent(element, 0, newColumns, currentRows - 1, currentColumns - 1)) {
      return true;
    }
  }

  return false;
};

/**
 * Check if unmerging a cell would lose data
 */
export const unmergeWouldLoseData = (
  element: ReportTableElement,
  mergeRow: number,
  mergeCol: number
): boolean => {
  const mergedCell = element.mergedCells?.find(
    (cell) => cell.row === mergeRow && cell.col === mergeCol
  );

  if (!mergedCell || (mergedCell.rowSpan === 1 && mergedCell.colSpan === 1)) {
    return false;
  }

  // Check if any cell in the merged range (except the top-left) has content
  const endRow = mergedCell.row + mergedCell.rowSpan - 1;
  const endCol = mergedCell.col + mergedCell.colSpan - 1;

  // Check all cells except the origin (top-left)
  const cellData = normalizeTableCellData(element.cellData, element.rows, element.columns);

  for (let row = mergedCell.row; row <= endRow; row++) {
    for (let col = mergedCell.col; col <= endCol; col++) {
      // Skip the origin cell
      if (row === mergedCell.row && col === mergedCell.col) {
        continue;
      }
      if (cellHasContent(cellData[row]?.[col] ?? '')) {
        return true;
      }
    }
  }

  return false;
};

/**
 * Get validation error message for table operations
 */
export const getTableValidationMessage = (
  operation: 'resize' | 'unmerge',
  hasData: boolean
): string | null => {
  if (!hasData) {
    return null;
  }

  if (operation === 'resize' || operation === 'unmerge') {
    return TABLE_DATA_LOSS_WARNING;
  }

  return TABLE_DATA_LOSS_WARNING;
};
