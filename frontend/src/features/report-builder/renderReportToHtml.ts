import type { ReportDocumentSchema } from './types/schema';
import { formatTextContent } from './utils/textFormatting';
import { normalizeTableCellData, normalizeTableLayout } from './utils/tableUtils';

const escapeHtml = (value: string): string => {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

export const renderReportToHtml = (schema: ReportDocumentSchema): string => {
  const visibleLayerSet = new Set(schema.layers.filter((layer) => layer.visible).map((layer) => layer.id));
  const sortedElements = [...schema.elements]
    .filter((element) => visibleLayerSet.has(element.layerId))
    .sort((a, b) => a.y - b.y || a.x - b.x);

  const children = sortedElements.map((element) => {
    const baseStyle = `position:absolute;left:${element.x}px;top:${element.y}px;width:${element.width}px;height:${element.height}px;transform:rotate(${element.rotation}deg);transform-origin:top left;`;

    if (element.type === 'rect') {
      return `<div style="${baseStyle}background:${element.fill};border:${element.strokeWidth}px solid ${element.stroke};"></div>`;
    }

    if (element.type === 'image') {
      return `<img src="${escapeHtml(element.src)}" style="${baseStyle}object-fit:${element.fit};" alt="report-image" />`;
    }

    if (element.type === 'table') {
      const layout = normalizeTableLayout(
        element.rows,
        element.columns,
        element.width,
        element.height,
        element.columnWidths,
        element.rowHeights,
      );
      const { rows, columns, columnWidths, rowHeights, width, height } = layout;
      const cellData = normalizeTableCellData(element.cellData, rows, columns);
      const cellFills = element.cellFills ?? {};
      const cellBolds = element.cellBolds ?? {};
      const cellItalics = element.cellItalics ?? {};
      const cellUnderlines = element.cellUnderlines ?? {};
      const cellTextAligns = element.cellTextAligns ?? {};
      const cellVerticalAligns = element.cellVerticalAligns ?? {};
      const fontWeight = element.bold ? '700' : '400';
      const fontStyle = element.italic ? 'italic' : 'normal';
      const textDecoration = element.underline ? 'underline' : 'none';
      const colGroup = `<colgroup>${columnWidths.map((width) => `<col style="width:${width}px;" />`).join('')}</colgroup>`;

      const getCellStyle = (row: number, col: number, isHeader: boolean): string => {
        const key = `${row}:${col}`;
        const bg = cellFills[key] ?? (isHeader ? element.headerFill : element.cellFill);
        const dynamicFontWeight = (cellBolds[key] ?? element.bold) ? '700' : fontWeight;
        const dynamicFontStyle = (cellItalics[key] ?? element.italic) ? 'italic' : fontStyle;
        const dynamicTextDecoration = (cellUnderlines[key] ?? element.underline) ? 'underline' : textDecoration;
        const textAlign = cellTextAligns[key] ?? 'left';
        const verticalAlign = cellVerticalAligns[key] ?? 'middle';
        return `border:${element.strokeWidth}px solid ${element.stroke};padding:4px 6px;font-family:${escapeHtml(element.fontFamily)};font-size:${element.fontSize}px;font-weight:${dynamicFontWeight};font-style:${dynamicFontStyle};text-decoration:${dynamicTextDecoration};color:${element.color};background:${bg};text-align:${textAlign};vertical-align:${verticalAlign};`;
      };

      const head = element.showHeader
        ? `<thead><tr style="height:${rowHeights[0] ?? 24}px;">${Array.from({ length: columns }).map((_, index) => `<th style="${getCellStyle(0, index, true)}">${escapeHtml(cellData[0]?.[index] ?? '')}</th>`).join('')}</tr></thead>`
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

      return `<div style="${baseStyle}width:${width}px;height:${height}px;box-sizing:border-box;"><table style="width:${width}px;min-height:${height}px;border-collapse:collapse;table-layout:fixed;border:${element.strokeWidth}px solid ${element.stroke};background:${element.cellFill};empty-cells:show;">${colGroup}${head}<tbody>${bodyRows}</tbody></table></div>`;
    }

    const textAlign = element.textAlign ?? 'left';
    const verticalAlign = element.verticalAlign ?? 'top';
    const justifyContent = verticalAlign === 'middle' ? 'center' : verticalAlign === 'bottom' ? 'flex-end' : 'flex-start';
    const padding = element.padding ?? 0;
    const lineHeight = element.lineHeight ?? 1.3;
    const letterSpacing = element.letterSpacing ?? 0;
    const fontWeight = element.bold ? '700' : '400';
    const fontStyle = element.italic ? 'italic' : 'normal';
    const textDecoration = element.underline ? 'underline' : 'none';

    const displayText = formatTextContent(element.text, {
      listType: element.listType,
      indentLevel: element.indentLevel,
      showParagraphMarks: element.showParagraphMarks,
    });

    return `<div style="${baseStyle}display:flex;flex-direction:column;justify-content:${justifyContent};box-sizing:border-box;padding:${padding}px;font-family:${escapeHtml(element.fontFamily)};font-size:${element.fontSize}px;color:${element.color};font-weight:${fontWeight};font-style:${fontStyle};text-decoration:${textDecoration};line-height:${lineHeight};letter-spacing:${letterSpacing}px;text-align:${textAlign};white-space:pre-wrap;overflow:hidden;">${escapeHtml(displayText)}</div>`;
  });

  return `<div style="position:relative;width:${schema.settings.width}px;height:${schema.settings.height}px;background:#fff;overflow:hidden;">${children.join('')}</div>`;
};
