import { Button } from '@/components';
import { TbDownload, TbPrinter, TbPlayerPlay } from 'react-icons/tb';

interface ReportExportPrintActionsProps {
  hasData: boolean;
  onExport: () => void;
  onProcess: () => void;
  processLabel?: string;
}

/** ปุ่ม Export Excel / Print / ประมวลผลหน้าจอ ใน header ของหน้ารายงาน stock ทุกหน้า */
export function ReportExportPrintActions({ hasData, onExport, onProcess, processLabel = 'ประมวลผลหน้าจอ' }: ReportExportPrintActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {hasData && (
        <>
          <Button variant="outline" onClick={onExport} icon={TbDownload}>
            Export Excel
          </Button>
          <Button variant="outline" onClick={() => globalThis.print()} icon={TbPrinter}>
            Print
          </Button>
        </>
      )}
      <Button variant="primary" onClick={onProcess} icon={TbPlayerPlay}>
        {processLabel}
      </Button>
    </div>
  );
}
