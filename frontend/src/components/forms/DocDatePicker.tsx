import type { ComponentProps } from 'react';
import DatePicker from './DatePicker';
import { useCanEditDate } from '@/regionAPI/auth/useCanEditDate';

interface DocDatePickerProps extends ComponentProps<typeof DatePicker> {
  /** ระบุ route ของเมนูเอง กรณี path ปัจจุบันมี param ต่อท้าย (เช่น `/sales/order/:id` ให้ส่ง `/sales/order`) */
  menuPath?: string;
  /** ข้อความอธิบายเมื่อไม่มีสิทธิ์ — ส่ง `null` เพื่อไม่แสดง */
  lockedHint?: string | null;
}

/**
 * ตัวกลาง DatePicker สำหรับ "วันที่เอกสาร" ที่ผูกสิทธิ์ RBAC อัตโนมัติ:
 * ถ้า user ไม่มี action `EDIT_DATE` บนเมนูปัจจุบัน (และไม่ใช่ admin) ช่องจะถูก disable เอง
 *
 * ใช้แทน DatePicker เฉพาะช่อง "วันที่/เวลาเอกสาร" — ช่องกรองวันที่ของหน้ารายงาน/ค้นหา
 * ให้ใช้ DatePicker ปกติต่อไป เพราะไม่ควรถูกล็อกตามสิทธิ์นี้
 */
const DocDatePicker = ({ menuPath, lockedHint = 'ไม่มีสิทธิ์แก้ไขวันที่เอกสาร', disabled, ...rest }: DocDatePickerProps) => {
  const canEditDate = useCanEditDate(menuPath);
  const locked = !canEditDate;

  return (
    <div className="flex flex-col gap-1 w-full">
      <DatePicker {...rest} disabled={disabled || locked} />
      {locked && lockedHint && (
        <span className="text-[11px] text-slate-400 px-0.5">{lockedHint}</span>
      )}
    </div>
  );
};

export default DocDatePicker;
