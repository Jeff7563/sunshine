import type { ReactNode } from 'react';

type PermissionCheckboxSlotProps = {
  checkbox: ReactNode;
  trailing?: ReactNode;
};

/** จัด checkbox ให้ตรงกันทั้งหัวตารางและแถวข้อมูล (เว้นที่ไอคอน ! / ล็อก) */
export const PermissionCheckboxSlot = ({ checkbox, trailing }: PermissionCheckboxSlotProps) => (
  <div className="flex justify-center">
    <span className="inline-flex items-center gap-1">
      {checkbox}
      <span className="inline-flex w-7 items-center justify-start gap-0.5">{trailing}</span>
    </span>
  </div>
);
