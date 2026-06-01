import React from 'react';

const BrandValues: React.FC = () => {
  return (
    <section className="bg-zinc-50 py-10 border-y border-zinc-200 mt-8 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-100">
            <div className="text-orange-500 text-3xl shrink-0"><i className="fa-solid fa-warehouse"></i></div>
            <div>
              <h4 className="font-bold text-zinc-900 text-sm">คลังสินค้ามาตรฐานใหญ่ที่สุด</h4>
              <p className="text-xs text-zinc-500">ควบคุมอุณหภูมิและความชื้นอย่างเหมาะสม</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-100">
            <div className="text-orange-500 text-3xl shrink-0"><i className="fa-solid fa-gears"></i></div>
            <div>
              <h4 className="font-bold text-zinc-900 text-sm">อะไหล่แท้รับประกันศูนย์</h4>
              <p className="text-xs text-zinc-500">มั่นใจในคุณภาพมาตรฐานผู้ผลิต 100%</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-100">
            <div className="text-orange-500 text-3xl shrink-0"><i className="fa-solid fa-user-shield"></i></div>
            <div>
              <h4 className="font-bold text-zinc-900 text-sm">ของแถมจัดเต็มระดับ Premium</h4>
              <p className="text-xs text-zinc-500">หมวกกันน็อคและอุปกรณ์มาตรฐานยุโรป</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-zinc-100">
            <div className="text-orange-500 text-3xl shrink-0"><i className="fa-solid fa-truck-fast"></i></div>
            <div>
              <h4 className="font-bold text-zinc-900 text-sm">จัดส่งด่วนทั่วประเทศ</h4>
              <p className="text-xs text-zinc-500">ส่งถึงมือหน้าบ้านพร้อมทีมเทคนิคดูแล</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default BrandValues;
