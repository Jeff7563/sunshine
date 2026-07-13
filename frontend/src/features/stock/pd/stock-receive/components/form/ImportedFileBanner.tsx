import { TbFileSpreadsheet, TbX } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';
import type { ImportedFileInfo } from './ReceiveTabContent';

interface ImportedFileBannerProps {
  importedFile: ImportedFileInfo;
  sourceFrom: string;
  status: string;
  onCancel: () => void;
}

/** แถบแจ้งสรุปไฟล์ Excel/CSV ที่นำเข้าแล้ว แสดงเหนือแท็บฟอร์มรับสินค้า */
export default function ImportedFileBanner({ importedFile, sourceFrom, status, onCancel }: ImportedFileBannerProps) {
  return (
    <div className="flex items-center gap-4 bg-primary-500 text-white rounded-2xl px-6 py-4 mb-6 shadow-lg shadow-primary-200/40 animate-in slide-in-from-top duration-300">
      <div className="p-2 bg-white/20 rounded-xl shrink-0">
        <TbFileSpreadsheet size={22} />
      </div>
      <div className="flex-1 min-w-0">
        <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
          ไฟล์ที่นำเข้า
        </BodyText>
        <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 truncate text-white">
          {importedFile.fileName}
        </BodyText>
      </div>
      <div className="text-center px-5 border-x border-white/20">
        <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
          จำนวนรถรวม
        </BodyText>
        <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 text-white">
          {importedFile.vehicleCount}{' '}
          <BodyText as="span" className="text-sm font-medium opacity-80 text-white">
            คัน
          </BodyText>
        </BodyText>
      </div>
      <div className="text-center px-5 border-r border-white/20">
        <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none text-white">
          นำเข้าตามสถานะ
        </BodyText>
        <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 text-white">
          {sourceFrom || '-'}
        </BodyText>
      </div>
      {status === 'pending' && (
        <button
          type="button"
          onClick={onCancel}
          className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-xl text-sm font-bold transition-all active:scale-95 text-white"
        >
          <TbX size={16} />
          ยกเลิก Excel นี้
        </button>
      )}
    </div>
  );
}
