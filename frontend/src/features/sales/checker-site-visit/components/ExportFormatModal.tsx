import { TbFileTypePdf, TbFileSpreadsheet } from 'react-icons/tb';
import ModalFrame from '@/components/ui/Modal/ModalFrame';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';
import type { ProductSalesRequest } from '@/regionAPI/sl/sl_checker_site_visit/types';
import { Alert } from '@/utils/alerts/sweetalert';

export type ExportFormat = 'pdf' | 'excel';

interface ExportFormatModalProps {
  open: boolean;
  item: ProductSalesRequest | null;
  onClose: () => void;
}

function exportPlaceholder(item: ProductSalesRequest, format: ExportFormat) {
  const ext = format === 'pdf' ? 'pdf' : 'xlsx';
  const mime =
    format === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const label = format === 'pdf' ? 'PDF' : 'Excel';
  const content =
    format === 'pdf'
      ? `รายละเอียดใบคำขอ ${item.requestNo} (PDF placeholder)`
      : `เลขที่คำขอ,ชื่อลูกค้า,สาขา\n${item.requestNo},${item.customerName},${item.branch}`;

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${item.requestNo}-export.${ext}`;
  a.click();
  URL.revokeObjectURL(url);
  Alert.toast(`Export เป็น ${label} แล้ว`, 'success');
}

export function ExportFormatModal({ open, item, onClose }: ExportFormatModalProps) {
  if (!open || !item) return null;

  const handleExport = (format: ExportFormat) => {
    exportPlaceholder(item, format);
    onClose();
  };

  return (
    <ModalFrame
      title="Export ใบคำขอ"
      subtitle={item.requestNo}
      onClose={onClose}
      maxWidth="sm"
      footerContent={
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-normal text-gray-600 hover:bg-gray-50 transition-all"
        >
          ยกเลิก
        </button>
      }
    >
      <div className="space-y-4">
        <BodyText as="p" className="text-sm text-gray-600">
          ต้องการ export เป็นรูปแบบใด?
        </BodyText>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="flex flex-col items-center gap-2 rounded-xl border border-red-100 bg-red-50/50 p-4
                       text-red-700 hover:bg-red-50 hover:border-red-200 transition-all active:scale-[0.98]"
          >
            <TbFileTypePdf size={28} />
            <SectionTitle as="span" className="text-sm text-red-800">
              PDF
            </SectionTitle>
            <BodyText as="span" className="text-[11px] text-red-600/80">
              ไฟล์เอกสาร .pdf
            </BodyText>
          </button>

          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="flex flex-col items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4
                       text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200 transition-all active:scale-[0.98]"
          >
            <TbFileSpreadsheet size={28} />
            <SectionTitle as="span" className="text-sm text-emerald-800">
              Excel
            </SectionTitle>
            <BodyText as="span" className="text-[11px] text-emerald-600/80">
              ไฟล์ตาราง .xlsx
            </BodyText>
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
