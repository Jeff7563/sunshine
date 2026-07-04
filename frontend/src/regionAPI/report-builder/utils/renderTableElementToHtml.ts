import type { ReportTableElement } from '@/regionAPI/report-builder/types/schema';
import {
  getTableInnerCellBorderCss,
  getTableOuterBorderCss,
  getTableRowType,
} from './tableBorderPresets';
import { createReportTableViewModel, getTableStyleKey } from './tableElementViewModel';

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const renderTableElementToHtml = (element: ReportTableElement, baseStyle: string): string => {
  const repeatHeaderOnPrint = element.repeatHeaderOnPrint ?? true;
  const {
    borderPreset,
    borderLineStyle,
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
    cellData,
    cellFills,
    cellBolds,
    cellItalics,
    cellUnderlines,
    cellTextAligns,
    cellVerticalAligns,
  } = createReportTableViewModel(element);
  const fontWeight = element.bold ? '700' : '400';
  const fontStyle = element.italic ? 'italic' : 'normal';
  const textDecoration = element.underline ? 'underline' : 'none';
  const colGroup = `<colgroup>${columnWidths.map((columnWidth) => `<col style="width:${columnWidth}px;" />`).join('')}</colgroup>`;

  const getCellStyle = (row: number, col: number, isHeader: boolean): string => {
    const rowType = getTableRowType(element, row);
    const key = getTableStyleKey(row, col);
    const bg = cellFills[key] ?? ((isHeader || rowType === 'header') ? element.headerFill : element.cellFill);
    const rowBold = rowType === 'header' || rowType === 'subtotal' || rowType === 'total';
    const baseBold = rowBold || Boolean(element.bold);
    const dynamicFontWeight = (cellBolds[key] ?? baseBold) ? '700' : fontWeight;
    const dynamicFontStyle = (cellItalics[key] ?? element.italic) ? 'italic' : fontStyle;
    const dynamicTextDecoration = (cellUnderlines[key] ?? element.underline) ? 'underline' : textDecoration;
    const textAlign = cellTextAligns[key] ?? 'left';
    const verticalAlign = cellVerticalAligns[key] ?? 'middle';
    const rowStrokeWidth = strongRows.has(row) ? strongRuleWidth : baseStrokeWidth;
    const border = getTableInnerCellBorderCss(
      borderFlags.showInnerVertical,
      borderFlags.showInnerHorizontal,
      element.stroke,
      borderLineStyle,
      baseStrokeWidth,
      rowStrokeWidth,
    );

    return `${border}padding:4px 6px;font-family:${escapeHtml(element.fontFamily)};font-size:${element.fontSize}px;font-weight:${dynamicFontWeight};font-style:${dynamicFontStyle};text-decoration:${dynamicTextDecoration};color:${element.color};background:${bg};text-align:${textAlign};vertical-align:${verticalAlign};`;
  };

  const theadStyle = repeatHeaderOnPrint ? 'display:table-header-group;' : 'display:table-row-group;';
  const head = element.showHeader
    ? `<thead style="${theadStyle}"><tr style="height:${rowHeights[0] ?? 24}px;">${Array.from({ length: columns }).map((_, index) => `<th style="${getCellStyle(0, index, true)}">${escapeHtml(cellData[0]?.[index] ?? '')}</th>`).join('')}</tr></thead>`
    : '';

  const startRow = element.showHeader ? 1 : 0;
  const bodyRows = Array.from({ length: rows - startRow })
    .map((_, rowOffset) => {
      const rowIndex = rowOffset + startRow;
      const cells = Array.from({ length: columns })
        .map((__, colIndex) => `<td style="${getCellStyle(rowIndex, colIndex, false)}">${escapeHtml(cellData[rowIndex]?.[colIndex] ?? '')}</td>`)
        .join('');
      return `<tr style="height:${rowHeights[rowIndex] ?? 24}px;">${cells}</tr>`;
    })
    .join('');

  const tableBorder = getTableOuterBorderCss(
    borderPreset,
    element.stroke,
    borderLineStyle,
    baseStrokeWidth,
    thickBottomWidth,
  );

  return `<div class="rb-table-wrap" style="${baseStyle}width:${width}px;height:${height}px;box-sizing:border-box;"><table class="rb-table" style="width:${width}px;min-height:${height}px;border-collapse:collapse;table-layout:fixed;${tableBorder}background:${element.cellFill};empty-cells:show;">${colGroup}${head}<tbody>${bodyRows}</tbody></table></div>`;
};