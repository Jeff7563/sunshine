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
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-50 text-rose-500 rounded-2xl border border-rose-100">
              <TbAlertTriangle size={24} />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-lg tracking-tight">{title || 'ยืนยันการยกเลิกเอกสาร'}</h3>
              <p className="text-xs font-bold text-gray-400 mt-0.5">กรุณาระบุเหตุผลก่อนดำเนินการ</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
            <TbX size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Body */}
        <div className="px-8 py-6 space-y-5">
          <div className="flex items-center gap-4">
            <span className="w-28 text-right text-[13px] font-bold text-gray-600 shrink-0">ประเภทเอกสาร</span>
            <div className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900">{docType}</div>
          </div>
          <div className="flex items-center gap-4">
            <span className="w-28 text-right text-[13px] font-bold text-gray-600 shrink-0">เลขที่เอกสาร</span>
            <div className="flex-1 px-4 py-2.5 bg-gray-50 border border-gray-100 rounded-xl text-sm font-black text-gray-900 font-mono">{docNo}</div>
          </div>
          <div className="flex items-start gap-4">
            <span className="w-28 text-right text-[13px] font-bold text-gray-600 shrink-0 pt-2.5">เหตุผล <span className="text-red-500">*</span></span>
            <textarea
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={3}
              placeholder="ระบุเหตุผลการยกเลิก..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-900 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 outline-none resize-none transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-8 py-5 bg-gray-50/50 border-t border-gray-100 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2.5 border border-gray-200 rounded-xl text-[13px] font-black text-gray-500 hover:bg-gray-100 transition-all active:scale-95">
            ปิด
          </button>
          <button
            onClick={handleConfirm}
            disabled={!remark.trim()}
            className="px-8 py-2.5 bg-rose-600 text-white rounded-xl text-[13px] font-black hover:bg-rose-700 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed border border-rose-500"
          >
            ยืนยันยกเลิก
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoidModal;
