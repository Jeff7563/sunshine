import type { ReportTextListType } from '@/regionAPI/report-builder/types/schema';

export const CURRENT_TIME_TOKEN = '{{CURRENT_TIME}}';
export const CURRENT_DATE_TOKEN = '{{CURRENT_DATE}}';

export interface TextFormattingOptions {
  listType?: ReportTextListType;
  indentLevel?: number;
  showParagraphMarks?: boolean;
}

const formatCurrentTime = (value: Date): string => {
  return new Intl.DateTimeFormat('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(value);
};

const formatCurrentDate = (value: Date): string => {
  return new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(value);
};

const resolveDynamicText = (rawText: string): string => {
  if (!rawText.includes(CURRENT_TIME_TOKEN) && !rawText.includes(CURRENT_DATE_TOKEN)) {
    return rawText;
  }

  const now = new Date();
  return rawText
    .split(CURRENT_TIME_TOKEN)
    .join(formatCurrentTime(now))
    .split(CURRENT_DATE_TOKEN)
    .join(formatCurrentDate(now));
};

export const getTextFontStyle = (
  isBold?: boolean,
  isItalic?: boolean,
): 'normal' | 'bold' | 'italic' | 'bold italic' => {
  if (isBold && isItalic) {
    return 'bold italic';
  }
  if (isBold) {
    return 'bold';
  }
  if (isItalic) {
    return 'italic';
  }
  return 'normal';
};

export const formatTextContent = (
  rawText: string,
  options: TextFormattingOptions,
): string => {
  const lines = resolveDynamicText(rawText).split('\n');
  const indent = ' '.repeat(Math.max(0, options.indentLevel ?? 0) * 2);
  let number = 1;

  return lines
    .map((line, index) => {
      const hasText = line.trim().length > 0;
      const isSingleEmptyLine = !hasText && lines.length === 1 && index === 0;
      let prefix = '';

      if (options.listType === 'bullet' && hasText) {
        prefix = '• ';
      }
      if (options.listType === 'number' && hasText) {
        prefix = `${number}. `;
        number += 1;
      }
      if ((options.listType === 'check' || options.listType === 'check-checked') && (hasText || isSingleEmptyLine)) {
        prefix = '☑ ';
      }
      if (options.listType === 'check-unchecked' && (hasText || isSingleEmptyLine)) {
        prefix = '☐ ';
      }

      const paragraphSuffix = options.showParagraphMarks ? ' ¶' : '';
      return `${indent}${prefix}${line}${paragraphSuffix}`;
    })
    .join('\n');
};

export const sortTextLines = (text: string): string => {
  const lines = text.split('\n');
  return [...lines]
    .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
    .join('\n');
};
