import { useState } from 'react';
import { createPortal } from 'react-dom';
import { TbAlertTriangle, TbX, TbChevronDown, TbLoader2 } from 'react-icons/tb';
import { useRejectionReason } from '@/features/parameters/setup-rejection-reasons/hooks/useRejectionReason';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface VoidModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (remark: string) => void;
  docNo: string;
  docType: string;
  title?: string;
  requestedBy?: string;
  voidDate?: string;
}

type InfoRow = {
  label: string;
  value: string;
  highlight?: boolean;
};

const VoidModal = ({ open, onClose, onConfirm, docNo, docType, title, requestedBy, voidDate }: VoidModalProps) => {
  const [selectedReasonId, setSelectedReasonId] = useState('');
  const { data: reasons, loading: loadingReasons } = useRejectionReason();

  if (!open) return null;

  const selectedReason = reasons.find((r) => String(r.id) === selectedReasonId);

  const handleConfirm = () => {
    if (!selectedReason) return;
    onConfirm(`[${selectedReason.reason_code}] ${selectedReason.name}`);
    setSelectedReasonId('');
  };

  const handleClose = () => {
    setSelectedReasonId('');
    onClose();
  };

  const infoRows: InfoRow[] = [
    { label: 'Document Type', value: docType },
    { label: 'Reference No.', value: docNo, highlight: true },
    { label: 'ผู้ขอยกเลิก', value: requestedBy || 'ไม่ระบุ' },
    { label: 'วันที่ยกเลิก', value: voidDate || '-' },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="bg-white rounded-[2rem] w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-rose-900 px-6 py-5 text-white">
          <div className="absolute top-0 right-0 w-36 h-36 bg-rose-500/15 rounded-full -mr-16 -mt-16 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 shrink-0 bg-rose-500/20 rounded-xl flex items-center justify-center border border-rose-400/30 text-rose-400">
                <TbAlertTriangle size={24} />
              </div>
              <SectionTitle as="h3" className="text-lg font-semibold text-white truncate">
                {title || 'ยกเลิกเอกสาร'}
              </SectionTitle>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white/70 hover:text-white transition-colors"
              aria-label="ปิด"
            >
              <TbX size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-7 space-y-6 bg-white">
          <div className="space-y-4">
            {infoRows.map((row) => (
              <div key={row.label} className="grid grid-cols-[140px_1fr] items-center gap-4">
                <BodyText as="span" className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">
                  {row.label}
                </BodyText>
                <div
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-right ${
                    row.highlight
                      ? 'bg-rose-50 text-rose-600 border border-rose-200'
                      : 'bg-slate-50 text-slate-800 border border-slate-100'
                  }`}
                >
                  {row.value}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            <BodyText as="label" className="text-sm font-medium text-slate-600">
              เหตุผลการยกเลิก <BodyText as="span" className="text-rose-500">*</BodyText>
            </BodyText>

            {loadingReasons ? (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-rose-100 bg-rose-50/30 text-slate-500">
                <TbLoader2 size={16} className="animate-spin text-rose-400" />
                <BodyText as="span" className="text-sm">กำลังโหลดรายการเหตุผล...</BodyText>
              </div>
            ) : (
              <div className="relative">
                <select
                  value={selectedReasonId}
                  onChange={(e) => setSelectedReasonId(e.target.value)}
                  className="w-full appearance-none pl-4 pr-10 py-3 rounded-xl border border-rose-200 text-sm text-slate-800 bg-rose-50/30 focus:bg-white focus:border-rose-400 focus:ring-2 focus:ring-rose-500/10 outline-none transition-all cursor-pointer"
                >
                  <option value="" disabled>
                    — เลือกเหตุผลการยกเลิก —
                  </option>
                  {reasons
                    .filter((r) => r.is_active !== false)
                    .map((r) => (
                      <option key={r.id} value={String(r.id)}>
                        [{r.reason_code}] {r.name}
                      </option>
                    ))}
                </select>
                <TbChevronDown
                  size={18}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-rose-400 pointer-events-none"
                />
              </div>
            )}

            {selectedReason?.description && (
              <BodyText as="p" className="text-xs text-slate-500 italic px-1">
                {selectedReason.description}
              </BodyText>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedReason}
              className={`min-w-[220px] px-6 py-3 rounded-xl text-sm font-semibold transition-all ${
                selectedReason
                  ? 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:opacity-95 shadow-md shadow-rose-200/50'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              ยืนยันการยกเลิกเอกสาร
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default VoidModal;
