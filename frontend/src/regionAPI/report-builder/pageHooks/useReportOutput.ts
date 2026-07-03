import { useState } from 'react';
import { exportReportSchemasToPdf } from '../exportPdf';
import { renderReportToHtml } from '../renderReportToHtml';
import type { ReportDocumentSchema } from '@/regionAPI/report-builder/types/schema';

interface UseReportOutputOptions {
  activeSchema: ReportDocumentSchema;
  exportPagesForPdf: () => ReportDocumentSchema[];
}

export const useReportOutput = ({
  activeSchema,
  exportPagesForPdf,
}: UseReportOutputOptions) => {
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      const schemas = exportPagesForPdf();
      const first = schemas[0];
      if (!first) {
        throw new Error('No page schema to export');
      }

      const blob = await exportReportSchemasToPdf(schemas, {
        format: first.settings.format === 'Custom' ? undefined : first.settings.format,
        pageSize: first.settings.format === 'Custom'
          ? { width: first.settings.width, height: first.settings.height, unit: 'px' }
          : undefined,
        landscape: first.settings.orientation === 'landscape',
      });

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'report.pdf';
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Export failed';
      window.alert(message);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    const html = renderReportToHtml(activeSchema);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    iframe.srcdoc = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Print Report</title>
    <style>
      body { margin: 0; background: #ffffff; }
      @media print {
        body { margin: 0; }
      }
    </style>
  </head>
  <body>${html}</body>
</html>`;

    iframe.onload = () => {
      const printWindow = iframe.contentWindow;
      if (!printWindow) {
        cleanup();
        window.alert('Unable to open print preview.');
        return;
      }

      const onAfterPrint = () => {
        printWindow.removeEventListener('afterprint', onAfterPrint);
        cleanup();
      };

      printWindow.addEventListener('afterprint', onAfterPrint);
      printWindow.focus();
      printWindow.print();
      window.setTimeout(cleanup, 2000);
    };
  };

  return {
    handleExportPdf,
    handlePrint,
    isExportingPdf,
  };
};
