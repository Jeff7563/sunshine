import { renderReportToHtml } from './renderReportToHtml';
import type { ReportDocumentSchema, ReportPresetPageFormat } from '@/regionAPI/report-builder/types/schema';

interface ExportPdfOptions {
  endpoint?: string;
  format?: ReportPresetPageFormat;
  pageSize?: {
    width: number;
    height: number;
    unit?: 'px' | 'mm' | 'cm' | 'in';
  };
  landscape?: boolean;
  margin?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
}

export const exportReportSchemasToPdf = async (
  schemas: ReportDocumentSchema[],
  options: ExportPdfOptions = {},
): Promise<Blob> => {
  if (schemas.length === 0) {
    throw new Error('At least one schema is required');
  }

  const configuredEndpoint = options.endpoint
    ?? (import.meta.env.VITE_REPORT_EXPORT_ENDPOINT as string | undefined)
    ?? '/api/report/export-pdf';
  const pages = schemas.map((schema) => ({ html: renderReportToHtml(schema) }));
  const hasCustomPageSize = Boolean(options.pageSize);

  const postExport = async (endpoint: string): Promise<Response> => {
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pages,
        format: hasCustomPageSize ? undefined : (options.format ?? 'A4'),
        pageSize: options.pageSize,
        landscape: options.landscape ?? false,
        margin: options.margin,
      }),
    });
  };

  let response: Response;
  try {
    response = await postExport(configuredEndpoint);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch';
    throw new Error(`Export service unreachable: ${message}`);
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to export PDF');
  }

  return response.blob();
};
