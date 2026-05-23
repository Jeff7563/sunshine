/**
 * หน้า "บันทึกต้นทุนค่าซ่อม / ปรับปรุงสภาพ" (Premiums Repair Cost Page)
 * (ไฟล์ Re-export สำหรับเรียกใช้งานคอมโพเนนต์หลัก)
 */
import React from 'react';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


const PremiumsRepairCostPage = () => {
  return (
    <div className="p-6">
      <PageTitle className="text-2xl font-bold">บันทึกต้นทุนค่าซ่อมรถ (Repair Cost)</PageTitle>
      <BodyText className="text-gray-500 mt-2">หน้านี้อยู่ระหว่างการพัฒนา...</BodyText>
    </div>
  );
};

export default PremiumsRepairCostPage;
