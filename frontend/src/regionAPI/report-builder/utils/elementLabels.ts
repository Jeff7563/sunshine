import type { ReportElement } from '@/regionAPI/report-builder/types/schema';

export const getElementDisplayName = (element: ReportElement): string => {
  if (element.type === 'text') {
    const normalized = element.text.replace(/\s+/g, ' ').trim();
    if (!normalized) {
      return 'Text (empty)';
    }
    return normalized.length > 28 ? `${normalized.slice(0, 28)}...` : normalized;
  }

  if (element.type === 'image') {
    const raw = element.src.trim();
    if (!raw) {
      return 'Image';
    }
    const tail = raw.split('/').pop() ?? raw;
    const clean = tail.split('?')[0] ?? tail;
    return clean.length > 28 ? `${clean.slice(0, 28)}...` : clean;
  }

  if (element.type === 'table') {
    return `Table ${element.rows}x${element.columns}`;
  }

  return 'Rectangle';
};
