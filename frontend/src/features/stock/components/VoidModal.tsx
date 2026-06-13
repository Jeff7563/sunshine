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

const VoidModal = ({ open, onClose, onConfirm, docNo, docType, title, requestedBy, voidDate }: VoidModalProps) => {
  const [selectedReasonId, setSelectedReasonId] = useState<string>('');
  const { data: reasons, loading: loadingReasons } = useRejectionReason();

  if (!open) return null;

  const selectedReason = reasons.find(r => String(r.id) === selectedReasonId);

  const handleConfirm = () => {
    if (!selectedReason) return;
    // ส่ง "reason_code — name" เป็น string เพื่อ backward-compatible กับทุก onConfirm ที่มีอยู่
    onConfirm(`[${selectedReason.reason_code}] ${selectedReason.name}`);
    setSelectedReasonId('');
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
      {/* Premium Void Modal */}
      <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">

        {/* Modal Header - Premium Dark Style (Red Fade for Void) */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-rose-900 px-8 py-7 text-white relative">
          <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/10 rounded-full -mr-20 -mt-20 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-rose-500/20 rounded-2xl flex items-center justify-center border border-rose-400/30 text-rose-400">
                <TbAlertTriangle size={26} />
              </div>
              <div>
                <SectionTitle as="h3" className="text-xl font-semibold tracking-tight text-white">{title || 'ยกเลิกเอกสาร'}</SectionTitle>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 transition-all text-white/50 hover:text-white"
            >
              <TbX size={20} />
            </button>
          </div>
        </div>

        {/* Body Content - V4 Standard Typography */}
        <div className="p-10 space-y-6 bg-white">
          <div className="space-y-4">
            {[
              { label: 'Document Type', value: docType },
              { label: 'Reference No.', value: docNo, highlight: true },
              { label: 'ผู้ขอยกเลิก', value: requestedBy || 'ไม่ระบุ' },
              { label: 'วันที่ยกเลิก', value: voidDate || '-' },
            ].map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-6 border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                <BodyText as="span" className="text-base font-semibold text-slate-500 shrink-0 uppercase tracking-tight">{item.label}</BodyText>
                <div className={`px-5 py-2.5 rounded-2xl text-base font-semibold flex-1 text-right max-w-[280px] ${item.highlight ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-slate-50/80 text-slate-800'}`}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <BodyText as="label" className="text-base font-semibold text-slate-500 flex items-center gap-2">
              เหตุผลการยกเลิก <BodyText as="span" className="text-rose-500">*</BodyText>
            </BodyText>

            {loadingReasons ? (
              <div className="flex items-center gap-3 px-5 py-4 rounded-3xl border border-rose-100 bg-rose-50/20 text-slate-400">
                <TbLoader2 size={18} className="animate-spin text-rose-400" />
                <BodyText as="span" className="text-base font-semibold">กำลังโหลดรายการเหตุผล...</BodyText>
              </div>
            ) : (
              <div className="relative">
                <select
                  value={selectedReasonId}
                  onChange={(e) => setSelectedReasonId(e.target.value)}
                  className="w-full appearance-none pl-5 pr-12 py-4 rounded-3xl border border-rose-100 text-base font-semibold text-slate-800 bg-rose-50/20 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5 outline-none transition-all shadow-inner cursor-pointer"
                >
                  <option value="" disabled>— เลือกเหตุผลการยกเลิก —</option>
                  {reasons.filter(r => r.is_active !== false).map(r => (
                    <option key={r.id} value={String(r.id)}>
                      [{r.reason_code}] {r.name}
                    </option>
                  ))}
                </select>
                <TbChevronDown
                  size={20}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-rose-400 pointer-events-none"
                />
              </div>
            )}

            {selectedReason?.description && (
              <BodyText as="p" className="text-sm font-semibold text-slate-400 italic px-2">
                💬 {selectedReason.description}
              </BodyText>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
            <button
              onClick={onClose}
              className="text-base font-semibold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest"
            >
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selectedReason}
              className={`px-10 py-4 rounded-3xl text-sm font-semibold tracking-tight transition-all duration-300 flex items-center gap-3 ${selectedReason
                ? 'bg-gradient-to-r from-red-500 via-rose-600 to-red-600 text-white hover:scale-[1.05] active:scale-[0.95] cursor-pointer'
                : 'bg-slate-100 text-slate-300 cursor-not-allowed grayscale'
                }`}
            >
              ยืนยันการยกเลิกเอกสาร
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VoidModal;
