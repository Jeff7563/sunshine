import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbCheck, TbBuildingSkyscraper } from 'react-icons/tb';
import { FIELD_TRANSLATIONS } from '@/constants/translations';
import { useAuth } from '@/features/auth/hooks/useAuth';

export interface ConfirmSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: any;
  title?: string;
  description?: string;
}

const ConfirmSubmitModal: React.FC<ConfirmSubmitModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data,
  title = "ยืนยันข้อมูลก่อนบันทึก",
  description = "กรุณาตรวจสอบความถูกต้องของข้อมูลทั้งหมดก่อนทำการบันทึก",
}) => {
  const { account } = useAuth();

  const companyDisplayName = useMemo(() => {
    const companyFromAccount = account?.companies?.find(
      (c) => c.company_id === account?.company_id
    )?.company_name;

    if (companyFromAccount) return companyFromAccount;

    if (typeof window !== 'undefined') {
      const storedCompanyName = localStorage.getItem('browserTitle');
      if (storedCompanyName) return storedCompanyName;
    }

    return null;
  }, [account]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center grid-flow-cols-3 p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/80">
          <div>
            <h3 className="text-xl font-bold text-gray-800">
              {title}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              {description}
            </p>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-2 hover:bg-gray-200 rounded-full transition-colors text-gray-500 hover:text-gray-700"
          >
            <TbX className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm flex items-start gap-3">
            <div className="mt-0.5 rounded-full bg-primary-50 text-primary-700 p-2">
              <TbBuildingSkyscraper className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                บริษัทที่กำลังบันทึก
              </p>
              <p className="text-base font-semibold text-slate-900">
                {companyDisplayName || 'ไม่พบข้อมูลบริษัท'}
              </p>
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-1 divide-y divide-gray-100">
              {Object.entries(data || {}).map(([key, value]) => (
                <div key={key} className="grid grid-cols-3 p-4 hover:bg-orange-50/50 transition-colors">
                  <div className="col-span-1 text-sm font-semibold text-gray-600 flex items-center">
                    {FIELD_TRANSLATIONS[key] || key}
                  </div>
                  <div className="col-span-2 text-sm text-gray-800 break-all font-mono bg-slate-50 p-2 rounded-lg border border-gray-100">
                    {value === null || value === undefined ? (
                      <span className="text-gray-400 italic">-</span>
                    ) : value === '' ? (
                      <span className="text-gray-400 italic">-</span>
                    ) : typeof value === 'boolean' ? (
                      value ? (
                        <span className="text-green-700 bg-green-100 border border-green-200 px-2 py-0.5 rounded-md font-bold text-xs">เปิดใช้งาน</span>
                      ) : (
                        <span className="text-red-700 bg-red-100 border border-red-200 px-2 py-0.5 rounded-md font-bold text-xs">FALSE</span>
                      )
                    ) : typeof value === 'object' ? (
                      JSON.stringify(value)
                    ) : (
                      String(value)
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 flex items-center justify-end gap-3 bg-white">
          <button
            onClick={onClose}
            type="button"
            className="px-6 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors active:scale-95"
          >
            กลับไปแก้ไข
          </button>
          <button
            onClick={onConfirm}
            type="button"
            className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-500/30"
          >
            <TbCheck className="w-5 h-5" />
            ยืนยันการบันทึก
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmSubmitModal;
