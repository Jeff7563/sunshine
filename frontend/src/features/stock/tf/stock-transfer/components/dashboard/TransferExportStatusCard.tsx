import { useEffect, useState } from 'react';
import { TbDownload, TbFileSpreadsheet, TbX } from 'react-icons/tb';
import { BodyText } from '@/components/data-display/Typography';

export interface TransferHistoryExportState {
  isOpen: boolean;
  status: 'idle' | 'processing' | 'ready';
  progress: number;
  fileName: string;
  fileLabel: string;
  generatedAt: string;
  downloadUrl: string;
}

interface TransferExportStatusCardProps {
  exportState: TransferHistoryExportState;
  onClose: () => void;
  onDownload: () => void;
}

/** toast มุมล่างขวาแจ้งสถานะเตรียมไฟล์ export ของหน้าประวัติโอนย้าย */
export default function TransferExportStatusCard({ exportState, onClose, onDownload }: TransferExportStatusCardProps) {
  const [shouldRender, setShouldRender] = useState(exportState.isOpen);
  const [isVisible, setIsVisible] = useState(exportState.isOpen);
  const [displayState, setDisplayState] = useState(exportState);

  useEffect(() => {
    if (exportState.isOpen) {
      setDisplayState(exportState);
    }
  }, [exportState]);

  useEffect(() => {
    if (exportState.isOpen) {
      setShouldRender(true);
      window.setTimeout(() => setIsVisible(true), 10);
      return;
    }

    setIsVisible(false);
    const timeoutId = window.setTimeout(() => {
      setShouldRender(false);
    }, 320);

    return () => window.clearTimeout(timeoutId);
  }, [exportState.isOpen]);

  if (!shouldRender) return null;

  const isReady = displayState.status === 'ready';

  return (
    <div className="fixed inset-0 z-[100120] pointer-events-none">
      <div
        className={`absolute bottom-4 right-4 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-2xl pointer-events-auto transition-all duration-300 ease-out ${
          isVisible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-6 opacity-0'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <BodyText as="p" className="text-lg font-semibold text-slate-900">
              {isReady ? 'ไฟล์ส่งออกพร้อมดาวน์โหลด' : 'กำลังเตรียมไฟล์ส่งออก'}
            </BodyText>
            <BodyText as="p" className="mt-1 text-sm text-slate-500">
              {isReady
                ? 'ระบบประมวลผลไฟล์เสร็จแล้ว คุณสามารถดาวน์โหลดไฟล์ลงเครื่องได้ทันที'
                : 'ระบบกำลังประมวลผลไฟล์ Excel สำหรับรายการที่เลือก โปรดรอสักครู่'}
            </BodyText>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="close export status"
          >
            <TbX className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-primary-100 bg-primary-50/60 p-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 rounded-lg bg-white p-2 text-primary-600 shadow-sm ring-1 ring-primary-100">
              <TbFileSpreadsheet className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <BodyText as="p" className="truncate text-sm font-semibold text-slate-900">
                  {displayState.fileLabel || displayState.fileName}
                </BodyText>
                <BodyText as="span" className="text-xs font-semibold text-primary-600">
                  {Math.round(displayState.progress)}%
                </BodyText>
              </div>
              <BodyText as="p" className="mt-1 text-xs text-slate-500">
                {isReady
                  ? `สร้างเมื่อ ${displayState.generatedAt || '-'}`
                  : 'กำลังสร้างไฟล์และเตรียมลิงก์ดาวน์โหลด'}
              </BodyText>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white ring-1 ring-primary-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${isReady ? 'bg-primary-400' : 'bg-primary-500'}`}
                  style={{ width: `${displayState.progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDownload}
          disabled={!isReady || !displayState.downloadUrl}
          className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-500 px-4 text-sm font-semibold text-primary-text shadow-sm transition hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          <TbDownload className="h-4 w-4" />
          ดาวน์โหลดไฟล์
        </button>
      </div>
    </div>
  );
}
