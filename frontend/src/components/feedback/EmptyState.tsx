import { SectionTitle } from '../data-display/Typography';
//// Empty State Component
//// ใช้แสดงหน้าว่างเมื่อไม่มีข้อมูลในระบบ
//// รองรับ:
//// - แสดง icon
//// - แสดง title และ description
//// - ปุ่ม action สำหรับเพิ่มข้อมูลใหม่
//// - custom action callback
//// เหมาะสำหรับ:
//// - หน้ารายการข้อมูลว่าง
//// - หน้าค้นหาไม่พบข้อมูล
//// - หน้าเริ่มต้นก่อนมีข้อมูลในระบบ

import React from 'react';
import { TbBox } from 'react-icons/tb';
import { FaPlus } from 'react-icons/fa6';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  onAction?: () => void;
  actionLabel?: string;
}

const EmptyState = ({
  title = 'ไม่พบข้อมูลในรายการ',
  description = 'ขณะนี้ยังไม่มีข้อมูลในระบบ กรุณาเริ่มรายการใหม่เพื่อบันทึกข้อมูล',
  icon = <TbBox size={40} />,
  onAction,
  actionLabel = 'เพิ่มรายการใหม่'
}: EmptyStateProps) => {
  return (
    <div className="bg-gray-50/50 border-2 border-dashed border-gray-100 rounded-3xl p-16 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-500">
      <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 border-4 border-gray-50 shadow-sm text-gray-300">
        {icon}
      </div>
      <SectionTitle as="h4" className="text-lg font-bold text-gray-900 mb-2">{title}</SectionTitle>
      <p className="text-sm font-medium text-gray-400 max-w-sm mb-8 leading-relaxed">
        {description}
      </p>
      
      {onAction && (
        <button 
          onClick={onAction}
          className="px-8 py-3 bg-white border-2 border-primary-200 text-primary-600 rounded-xl text-sm font-bold hover:bg-primary-500 hover:text-primary-text hover:border-primary-500 transition-all shadow-sm flex items-center gap-2.5 active:scale-95"
        >
          <FaPlus size={14} /> {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
