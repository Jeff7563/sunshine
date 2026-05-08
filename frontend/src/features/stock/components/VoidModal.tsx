import { useState } from 'react';
import { createPortal } from 'react-dom';
import { TbAlertTriangle, TbX, TbBan } from 'react-icons/tb';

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
  const [remark, setRemark] = useState('');

  if (!open) return null;

  const handleConfirm = () => {
    if (!remark.trim()) return;
    onConfirm(remark.trim());
    setRemark('');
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
                <h3 className="text-xl font-semibold tracking-tight text-white">{title || 'ยกเลิกเอกสาร'}</h3>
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
                <span className="text-base font-semibold text-slate-500 shrink-0 uppercase tracking-tight">{item.label}</span>
                <div className={`px-5 py-2.5 rounded-2xl text-base font-semibold flex-1 text-right max-w-[280px] ${item.highlight ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-slate-50/80 text-slate-800'}`}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-col gap-3">
            <label className="text-base font-semibold text-slate-500 flex items-center gap-2">
              ระบุเหตุผลการยกเลิก (REMARK) <span className="text-rose-500">*</span>
            </label>
            <textarea
              autoFocus
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={4}
              placeholder="กรุณาระบุเหตุผลที่ต้องการยกเลิกเอกสารนี้..."
              className="w-full px-5 py-4 rounded-3xl border border-rose-100 text-base font-semibold text-slate-800 bg-rose-50/20 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-500/5 outline-none resize-none transition-all shadow-inner placeholder:text-slate-300"
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-8 border-t border-slate-100 flex justify-between items-center">
            <button
              onClick={onClose}
              className="text-base font-semibold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest"
            >
              ยกเลิก (Keep)
            </button>
            <button
              onClick={handleConfirm}
              disabled={!remark.trim()}
              className={`px-10 py-4 rounded-3xl text-base font-black tracking-tight transition-all duration-300 flex items-center gap-3 ${
                remark.trim()
                  ? 'bg-gradient-to-r from-red-500 via-rose-600 to-red-600 text-white hover:scale-[1.05] active:scale-[0.95] cursor-pointer'
                  : 'bg-slate-100 text-slate-300 cursor-not-allowed grayscale'
              }`}
            >
              <TbBan size={22} className={remark.trim() ? 'animate-pulse' : ''} />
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
