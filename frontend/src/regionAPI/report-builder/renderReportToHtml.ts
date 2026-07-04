import type { ReportDocumentSchema } from '@/regionAPI/report-builder/types/schema';
import { formatTextContent } from '@/regionAPI/report-builder/utils/textFormatting';
import { renderTableElementToHtml } from '@/regionAPI/report-builder/utils/renderTableElementToHtml';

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
      return renderTableElementToHtml(element, baseStyle);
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

  return `<style>@media print{.rb-root{overflow:visible !important;}.rb-table-wrap{height:auto !important;overflow:visible !important;}.rb-table{break-inside:auto;page-break-inside:auto;}.rb-table thead{display:table-header-group;}.rb-table tr{break-inside:avoid;page-break-inside:avoid;}}</style><div class="rb-root" style="position:relative;width:${schema.settings.width}px;height:${schema.settings.height}px;background:#fff;overflow:hidden;">${children.join('')}</div>`;
};
