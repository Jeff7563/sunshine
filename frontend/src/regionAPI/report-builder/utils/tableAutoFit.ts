/**
 * Table AutoFit utilities for Word-like table behavior
 * Provides automatic column width calculation based on cell content
 */

import type { ReportTableElement } from '@/regionAPI/report-builder/types/schema';

const MIN_COLUMN_WIDTH = 40;
const MAX_COLUMN_WIDTH = 500;
const PADDING_PER_CELL = 12; // 6px padding on each side
const AVG_CHAR_WIDTH = 7; // Average character width in pixels at default font size

/**
 * Calculate the maximum allowed table width based on page settings
 * Ensures the table doesn't clip outside the printable canvas
 */
export const calculateMaxTableWidth = (
  tableX: number,
  pageWidth: number,
  margin = 24 // Default margin from page edge
): number => {
  return Math.max(MIN_COLUMN_WIDTH, pageWidth - tableX - margin);
};

/**
 * Estimate text width based on character count and font properties
 */
const estimateTextWidth = (text: string, fontSize = 12, fontFamily = 'Tahoma'): number => {
  const charCount = text.length;
  // Scale based on font size (baseline at 12px)
  const sizeFactor = fontSize / 12;
  // Adjust for font family (some fonts are wider)
  const familyFactor = fontFamily.toLowerCase().includes('condensed') ? 0.85 : 1;
  return Math.ceil(charCount * AVG_CHAR_WIDTH * sizeFactor * familyFactor);
};

/**
 * Calculate optimal column widths based on cell content
 */
export const calculateAutoFitColumnWidths = (
  element: ReportTableElement
): number[] => {
  const rows = Math.max(1, element.rows);
  const columns = Math.max(1, element.columns);
  const cellData = element.cellData ?? [];

  const columnWidths: number[] = [];

  // Calculate width for each column
  for (let col = 0; col < columns; col += 1) {
    let maxContentWidth = 0;

    for (let row = 0; row < rows; row += 1) {
      const cellText = cellData[row]?.[col] ?? '';
      const textWidth = estimateTextWidth(
        cellText,
        element.fontSize,
        element.fontFamily
      );
      maxContentWidth = Math.max(maxContentWidth, textWidth);
    }

    // Add padding and apply min/max constraints
    const fittedWidth = Math.max(
      MIN_COLUMN_WIDTH,
      Math.min(MAX_COLUMN_WIDTH, maxContentWidth + PADDING_PER_CELL)
    );
    columnWidths.push(fittedWidth);
  }

  return columnWidths;
};

/**
 * AutoFit row heights based on cell content (text wrapping)
 */
export const calculateAutoFitRowHeights = (
  element: ReportTableElement,
  columnWidths: number[]
): number[] => {
  const rows = Math.max(1, element.rows);
  const columns = Math.max(1, element.columns);
  const cellData = element.cellData ?? [];
  const lineHeight = element.fontSize * 1.3; // Default line height

  const rowHeights: number[] = [];

  // Calculate height for each row
  for (let row = 0; row < rows; row += 1) {
    let maxLines = 1;

    for (let col = 0; col < columns; col += 1) {
      const cellText = cellData[row]?.[col] ?? '';
      const columnWidth = columnWidths[col] ?? MIN_COLUMN_WIDTH;
      const availableWidth = columnWidth - PADDING_PER_CELL;

      if (availableWidth <= 0) {
        continue;
      }

      const textWidth = estimateTextWidth(
        cellText,
        element.fontSize,
        element.fontFamily
      );

      // Calculate how many lines this text needs
      const lines = Math.ceil(textWidth / availableWidth);
      maxLines = Math.max(maxLines, lines);
    }

    const fittedHeight = Math.max(24, maxLines * lineHeight + PADDING_PER_CELL);
    rowHeights.push(fittedHeight);
  }

  return rowHeights;
};

/**
 * Apply AutoFit to Contents to a table element
 */
export const applyAutoFitToContents = (
  element: ReportTableElement,
  pageWidth = 794 // Default A4 width
): Partial<ReportTableElement> => {
  const columnWidths = calculateAutoFitColumnWidths(element);
  const rowHeights = calculateAutoFitRowHeights(element, columnWidths);

  let totalWidth = columnWidths.reduce((sum, width) => sum + width, 0);
  const totalHeight = rowHeights.reduce((sum, height) => sum + height, 0);

  // Apply max-width constraint based on page margins
  const maxWidth = calculateMaxTableWidth(element.x, pageWidth);
  if (totalWidth > maxWidth) {
    const scale = maxWidth / totalWidth;
    // Scale down column widths proportionally
    const scaledWidths = columnWidths.map((width) => Math.max(MIN_COLUMN_WIDTH, Math.round(width * scale)));
    totalWidth = scaledWidths.reduce((sum, width) => sum + width, 0);

    return {
      columnWidths: scaledWidths,
      rowHeights,
      width: totalWidth,
      height: totalHeight,
      autoFitMode: 'contents',
    };
  }

  return {
    columnWidths,
    rowHeights,
    width: totalWidth,
    height: totalHeight,
    autoFitMode: 'contents',
  };
};

/**
 * AutoFit to Window (distribute columns evenly across available width)
 */
export const applyAutoFitToWindow = (
  element: ReportTableElement,
  availableWidth?: number
): Partial<ReportTableElement> => {
  const columns = Math.max(1, element.columns);
  const targetWidth = availableWidth ?? element.width;
  const evenWidth = Math.floor(targetWidth / columns);

  const columnWidths = Array.from({ length: columns }, () => evenWidth);
  const totalWidth = columnWidths.reduce((sum, width) => sum + width, 0);

  return {
    columnWidths,
    width: totalWidth,
    autoFitMode: 'window',
  };
};
