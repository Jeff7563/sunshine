import { SectionTitle } from '@/components';
import React from 'react';
import { FaWarehouse, FaWrench, FaFileInvoiceDollar, FaBoxesStacked } from 'react-icons/fa6';

const BrandValues: React.FC = () => {
  return (
    <section className="w-[calc(100vw-72px)] relative left-1/2 -translate-x-1/2 bg-zinc-50 py-12 border-y border-zinc-200 mt-16 mb-12">
      <div className="w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="flex items-center gap-5 p-5 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-200">
            <div className="text-primary-500 shrink-0 text-[40px]">
              <FaWarehouse />
            </div>
            <div className="text-left">
              <SectionTitle as="h4" className="font-bold text-zinc-900 text-sm sm:text-base mb-1">ระบบจัดการคลังแบบเรียลไทม์</SectionTitle>
              <p className="text-xs sm:text-sm text-zinc-500">ตรวจสอบและติดตามสต็อกรถและอะไหล่ได้แม่นยำ</p>
            </div>
          </div>

          <div className="flex items-center gap-5 p-5 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-200">
            <div className="text-primary-500 shrink-0 text-[40px]">
              <FaWrench />
            </div>
            <div className="text-left">
              <SectionTitle as="h4" className="font-bold text-zinc-900 text-sm sm:text-base mb-1">จัดการงานซ่อมบำรุงครบวงจร</SectionTitle>
              <p className="text-xs sm:text-sm text-zinc-500">บันทึกประวัติ วิเคราะห์ต้นทุน และการเบิกจ่ายอะไหล่</p>
            </div>
          </div>

          <div className="flex items-center gap-5 p-5 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-200">
            <div className="text-primary-500 shrink-0 text-[40px]">
              <FaFileInvoiceDollar />
            </div>
            <div className="text-left">
              <SectionTitle as="h4" className="font-bold text-zinc-900 text-sm sm:text-base mb-1">ระบบบัญชีและภาษีอัจฉริยะ</SectionTitle>
              <p className="text-xs sm:text-sm text-zinc-500">ออกรายงาน สรุปต้นทุน และจัดการเอกสารภาษีอัตโนมัติ</p>
            </div>
          </div>

          <div className="flex items-center gap-5 p-5 rounded-2xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-200">
            <div className="text-primary-500 shrink-0 text-[40px]">
              <FaBoxesStacked />
            </div>
            <div className="text-left">
              <SectionTitle as="h4" className="font-bold text-zinc-900 text-sm sm:text-base mb-1">โอนย้ายสินค้าระหว่างสาขา</SectionTitle>
              <p className="text-xs sm:text-sm text-zinc-500">ควบคุมการโอนย้ายและกระจายสินค้าได้อย่างไร้รอยต่อ</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default BrandValues;
