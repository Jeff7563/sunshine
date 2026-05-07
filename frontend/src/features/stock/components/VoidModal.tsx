import { useState } from 'react';
import { createPortal } from 'react-dom';
import { TbAlertTriangle, TbX } from 'react-icons/tb';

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
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Premium Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={onClose} 
      />

      {/* Premium Void Modal */}
      <div className="relative z-10 w-full max-w-lg bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Modal Header - Premium Dark Style (Danger Version) */}
        <div className="bg-gray-950 px-8 py-6 flex items-center justify-between relative overflow-hidden shrink-0 border-b-2 border-rose-500 rounded-t-[2rem]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10 flex items-center gap-5">
            <div className="p-3 bg-gray-900 rounded-2xl text-rose-500 shadow-inner border border-gray-800">
              <TbAlertTriangle size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight">{title || 'ระบุเหตุผลการยกเลิก'}</h3>
              <p className="text-[11px] font-bold text-gray-500 mt-1 uppercase tracking-[0.2em] opacity-80 leading-none">Action Authorization Required</p>
            </div>
          </div>

          <button 
            onClick={onClose} 
            className="relative z-10 p-2.5 bg-gray-900 hover:bg-gray-800 text-gray-500 hover:text-white rounded-xl transition-all border border-gray-800 shadow-lg active:scale-95"
          >
            <TbX size={20} />
          </button>
        </div>

        {/* Body Content */}
        <div className="px-8 py-10 space-y-8">
          <div className="space-y-4">
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">Document Type</span>
              <div className="col-span-2 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-inner">
                {docType}
              </div>
            </div>
            <div className="grid grid-cols-3 items-center gap-4">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">Reference No.</span>
              <div className="col-span-2 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-rose-600  tracking-tight shadow-inner">
                {docNo}
              </div>
            </div>
            {requestedBy && (
              <div className="grid grid-cols-3 items-center gap-4">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">ผู้ขอยกเลิก</span>
                <div className="col-span-2 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-inner">
                  {requestedBy}
                </div>
              </div>
            )}
            {voidDate && (
              <div className="grid grid-cols-3 items-center gap-4">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest text-right">วันที่ยกเลิก</span>
                <div className="col-span-2 px-5 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-inner">
                  {voidDate}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">
              ระบุเหตุผลการยกเลิก (REMARK) <span className="text-rose-500">*</span>
            </label>
            <textarea
              autoFocus
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              rows={4}
              placeholder="กรุณาระบุเหตุผลที่ต้องการยกเลิกเอกสารนี้..."
              className="w-full px-5 py-4 rounded-[1.5rem] border border-gray-100 text-sm font-bold text-gray-700 bg-gray-50/50 focus:border-rose-400 focus:ring-4 focus:ring-rose-500/10 outline-none resize-none transition-all shadow-sm"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between gap-4">
          <button 
            onClick={onClose} 
            className="px-8 py-3 rounded-xl text-sm font-bold text-gray-400 hover:text-gray-600 transition-all active:scale-95"
          >
            ยกเลิก (Keep)
          </button>
          <button
            onClick={handleConfirm}
            disabled={!remark.trim()}
            className="px-10 py-3.5 bg-rose-600 text-white rounded-2xl text-sm font-bold hover:bg-rose-700 transition-all  disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed border border-rose-500 shadow-xl shadow-rose-500/20 active:scale-95"
          >
            ยืนยันการยกเลิกเอกสาร
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default VoidModal;
