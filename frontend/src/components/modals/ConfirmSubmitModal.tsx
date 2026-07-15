import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbCheck, TbBuildingSkyscraper } from 'react-icons/tb';
import type { IconType } from 'react-icons';
import { FIELD_TRANSLATIONS } from './fieldLabels';
import { useAuth } from '@/regionAPI/auth/useAuth';

export interface ConfirmSubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  data: any;
  title?: string;
  description?: string;
  /** บันทึกฉบับร่างจากในป็อปอัพนี้เลย — ไม่ต้องมีปุ่มแยกนอกป็อปอัพ */
  onSaveDraft?: () => void;
  draftLabel?: string;
  /** ปรับปุ่มยืนยันหลัก ใช้กรณีนำ modal นี้ไปใช้กับ action อื่นที่ไม่ใช่บันทึก เช่น ลบ */
  confirmLabel?: string;
  confirmIcon?: IconType;
  /** true = ปุ่มยืนยันเป็นสีแดง (ใช้กับ action ทำลายข้อมูล เช่น ลบ) */
  danger?: boolean;
}

const ConfirmSubmitModal: React.FC<ConfirmSubmitModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  data,
  title = "ตรวจสอบความถูกต้องของข้อมูล",
  description = "กรุณาตรวจสอบข้อมูลและข้อมูลที่กรอกก่อนยืนยันการบันทึก",
  onSaveDraft,
  draftLabel = "บันทึกฉบับร่าง",
  confirmLabel = "ยืนยันการบันทึก",
  confirmIcon: ConfirmIcon = TbCheck,
  danger = false,
}) => {
  const { account } = useAuth();

  const companyDisplayName = useMemo(() => {
    const companyFromAccount = account?.companies?.find(
      (c) => c.company_os_id === account?.company_os_id
    )?.company_os_name;

    if (companyFromAccount) return companyFromAccount;

    if (typeof window !== 'undefined') {
      const storedCompanyName = localStorage.getItem('browserTitle');
      if (storedCompanyName) return storedCompanyName;
    }

    return null;
  }, [account]);

  if (!isOpen) return null;

  const dataEntries = Object.entries(data || {});
  const halfLength = Math.ceil(dataEntries.length / 2);
  const leftColumnData = dataEntries.slice(0, halfLength);
  const rightColumnData = dataEntries.slice(halfLength);

  // ฟังก์ชันช่วยเรนเดอร์ Value ปรับเป็นสีดำและหนาระดับปกติ (font-normal / font-medium)
  const renderValue = (value: any) => {
    if (value === null || value === undefined || value === '') {
      return <span className="text-neutral-400 italic font-normal">-</span>;
    }
    
    // ตรวจสอบว่าเป็น Date Object
    if (value instanceof Date) {
      const d = value.getDate().toString().padStart(2, '0');
      const m = (value.getMonth() + 1).toString().padStart(2, '0');
      const y = value.getFullYear().toString().slice(-2);
      return <span className="text-black font-medium">{`${d}/${m}/${y}`}</span>;
    }

    // ตรวจสอบว่าเป็น Date String (เช่น YYYY-MM-DD หรือ ISO 8601)
    const dateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;
    if (typeof value === 'string' && dateRegex.test(value)) {
      const dateObj = new Date(value);
      if (!isNaN(dateObj.getTime())) {
        const d = dateObj.getDate().toString().padStart(2, '0');
        const m = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        const y = dateObj.getFullYear().toString().slice(-2);
        return <span className="text-black font-medium">{`${d}/${m}/${y}`}</span>;
      }
    }

    if (typeof value === 'boolean') {
      return value ? (
        <span className="inline-flex items-center text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full font-medium text-xs">
          เปิดใช้งาน
        </span>
      ) : (
        <span className="inline-flex items-center text-neutral-500 bg-neutral-100 px-2.5 py-0.5 rounded-full font-medium text-xs">
          ปิดใช้งาน
        </span>
      );
    }
    if (typeof value === 'object') {
      return (
        <pre className="text-xs font-mono bg-neutral-50 p-2 rounded-md max-h-24 overflow-y-auto whitespace-pre-wrap text-neutral-800">
          {JSON.stringify(value, null, 2)}
        </pre>
      );
    }
    return <span className="text-black font-medium">{String(value)}</span>;
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-900/30 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden relative z-10 flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header - ปรับชื่อหัวข้อเป็นสีดำคมชัด */}
        <div className="p-6 text-center relative border-b border-neutral-50">
          <h3 className="text-xl font-semibold text-black tracking-tight">
            {title}
          </h3>
          <p className="text-sm text-neutral-500 mt-1.5">
            {description}
          </p>
          <button
            onClick={onClose}
            type="button"
            className="absolute top-6 right-6 p-1.5 hover:bg-neutral-100 rounded-full transition-colors text-neutral-400 hover:text-neutral-600"
          >
            <TbX className="w-5 h-5" />
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 bg-white">
          
          {/* Banner บริษัท - ปรับชื่อบริษัทเป็นสีดำชัดเจน */}
          <div className="mb-6 rounded-xl border border-neutral-200 bg-neutral-50/50 px-5 py-4 flex items-center gap-4">
            <div className="rounded-xl bg-neutral-800 text-white p-2.5 shadow-sm">
              <TbBuildingSkyscraper className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-neutral-500 tracking-wide">
                บริษัทที่กำลังบันทึก
              </p>
              <p className="text-base font-semibold text-black mt-0.5">
                {companyDisplayName || 'ไม่พบข้อมูลบริษัท'}
              </p>
            </div>
          </div>

          {/* โครงสร้าง 2 คอลัมน์ แบบ Clean Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 px-2">
            
            {/* คอลัมน์ฝั่งซ้าย */}
            <div className="flex flex-col">
              <div className="text-xs font-medium text-neutral-500 bg-neutral-100/70 px-3 py-1.5 rounded-md mb-2">
                ข้อมูลทั่วไป
              </div>
              <div className="space-y-3.5 px-3 py-1">
                {leftColumnData.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 text-sm items-center">
                    <span className="col-span-1 text-neutral-600 font-normal">
                      {FIELD_TRANSLATIONS[key] || key}
                    </span>
                    <div className="col-span-2">
                      {renderValue(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* คอลัมน์ฝั่งขวา */}
            <div className="flex flex-col mt-4 md:mt-0">
              <div className="text-xs font-medium text-neutral-500 bg-neutral-100/70 px-3 py-1.5 rounded-md mb-2">
                ข้อมูลการตั้งค่า / ข้อมูลเพิ่มเติม
              </div>
              <div className="space-y-3.5 px-3 py-1">
                {rightColumnData.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 text-sm items-center">
                    <span className="col-span-1 text-neutral-600 font-normal">
                      {FIELD_TRANSLATIONS[key] || key}
                    </span>
                    <div className="col-span-2">
                      {renderValue(value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-neutral-100 flex items-center justify-center gap-4 bg-white">
          <button
            onClick={onClose}
            type="button"
            className="px-8 py-2.5 text-sm font-semibold text-neutral-600 hover:text-black hover:bg-neutral-50 border border-neutral-300 rounded-xl transition-all active:scale-98 min-w-[140px]"
          >
            กลับไปแก้ไข
          </button>
          {onSaveDraft && (
            <button
              onClick={onSaveDraft}
              type="button"
              className="px-8 py-2.5 text-sm font-semibold text-neutral-700 hover:text-black bg-white hover:bg-neutral-50 border border-neutral-300 rounded-xl transition-all active:scale-98 min-w-[160px]"
            >
              {draftLabel}
            </button>
          )}
          <button
            onClick={onConfirm}
            type="button"
            className={`px-8 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-98 shadow-md min-w-[160px] ${
              danger
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-primary-500 hover:bg-primary-600 [color:var(--color-primary-text,#fff)]'
            }`}
          >
            <ConfirmIcon className="w-4 h-4" />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmSubmitModal;