import { useState } from 'react';
import { TbAlertTriangle, TbX } from 'react-icons/tb';

interface VoidModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (remark: string) => void;
  docNo: string;
  docType: string;
  title?: string;
}

const VoidModal = ({ open, onClose, onConfirm, docNo, docType, title }: VoidModalProps) => {
  const [remark, setRemark] = useState('');

  if (!open) return null;

  const handleConfirm = () => {
    if (!remark.trim()) return;
    onConfirm(remark.trim());
    setRemark('');
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white relative">
          <div className="flex items-center gap-5">
            <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl border border-rose-100 shadow-inner">
              <TbAlertTriangle size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 text-lg tracking-tight leading-none">{title || 'ยืนยันการยกเลิกเอกสาร'}</h3>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-1.5">Action Authorization Required</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2.5 hover:bg-gray-100 rounded-xl transition-all active:scale-90 text-gray-300">
            <TbX size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div className="px-8 py-8 space-y-6">
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest text-right">Document Type</span>
            <div className="col-span-2 px-5 py-2.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 shadow-inner">{docType}</div>
          </div>
          <div className="grid grid-cols-3 items-center gap-4">
            <span className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest text-right">Reference No.</span>
            <div className="col-span-2 px-5 py-2.5 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-semibold text-indigo-600 font-mono tracking-tight shadow-inner">{docNo}</div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest ml-1">
               เหตุผลการยกเลิก (REMARK) <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={3}
              placeholder="ระบุเหตุผลอย่างชัดเจน..."
              className="w-full px-5 py-3 rounded-2xl border border-gray-100 text-sm font-semibold text-gray-700 bg-gray-50/20 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 outline-none resize-none transition-all shadow-sm group-hover:bg-white"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex items-center justify-end gap-4">
          <button onClick={onClose} className="px-8 py-3 rounded-xl text-[13px] font-semibold text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all active:scale-95">
            Keep (เก็บไว้)
          </button>
          <button
            onClick={handleConfirm}
            disabled={!remark.trim()}
            className="px-10 py-3.5 bg-rose-600 text-white rounded-2xl text-[13px] font-semibold hover:bg-rose-700 transition-all active:scale-95 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed border border-rose-500 shadow-xl shadow-rose-500/20"
          >
            Void Document (ยืนยันยกเลิก)
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoidModal;
