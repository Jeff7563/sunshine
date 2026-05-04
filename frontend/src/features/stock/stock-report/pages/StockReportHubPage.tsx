import { TbBuildingWarehouse, TbArrowsTransferDown, TbArrowBackUp, TbMapPin, TbCurrencyBaht, TbHistory, TbTableExport, TbChartBar } from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop } from '../../components';

const reportCategories = [
  {
    title: 'ระบบรับสินค้า',
    items: [
      {
        title: 'รายงานสรุปการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต็อกและตรวจสอบยอดรับรวม',
        icon: TbBuildingWarehouse,
        color: 'emerald',
        path: '/stock/report/receive-summary',
      },
      {
        title: 'รายงานรับสินค้า (ราคาทุน)',
        description: 'ตรวจสอบต้นทุนรวมและราคาแยกตามใบกำกับภาษี',
        icon: TbCurrencyBaht,
        color: 'teal',
        path: '/stock/report/receive-cost',
      },
      {
        title: 'รายงานการรับสินค้า',
        description: 'ส่งออกข้อมูลการรับสินค้าเข้าสต็อกเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'emerald',
        path: '/stock/report/receive-excel',
      },
    ]
  },
  {
    title: 'ระบบสินค้าคงเหลือ',
    items: [
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า',
        icon: TbBuildingWarehouse,
        color: 'indigo',
        path: '/stock/report/inventory',
      },
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ส่งออกข้อมูลยอดคงเหลือปัจจุบันแยกตามคลังเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'indigo',
        path: '/stock/report/inventory-excel',
      },
    ]
  },
  {
    title: 'ระบบการโอนย้าย',
    items: [
      {
        title: 'รายงานการโอนย้ายสินค้าออกจากสาขา',
        description: 'ตรวจสอบการโอนย้ายรถและอุปกรณ์ไปยังสาขาหรือคลังอื่น',
        icon: TbArrowBackUp,
        color: 'amber',
        path: '/stock/report/receive-transfer',
      },
      {
        title: 'รายงานการโอนย้ายระหว่างคลัง',
        description: 'ประวัติการโอนสินค้าคลัง-คลังภายในหน่วยงาน',
        icon: TbArrowsTransferDown,
        color: 'cyan',
        path: '/stock/report/transfer-warehouse',
      },
      {
        title: 'รายงานสินค้าระหว่างทาง',
        description: 'รายการรถที่กำลังโอนย้ายและยังไม่ได้รับเข้าคลังปลายทาง',
        icon: TbMapPin,
        color: 'violet',
        path: '/stock/report/in-transit',
      },
      {
        title: 'รายงานการโอนย้ายตามเลขตัวถัง',
        description: 'ตรวจสอบประวัติการโอนย้ายแยกรายคันตามเลขตัวถัง',
        icon: TbHistory,
        color: 'rose',
        path: '/stock/report/transfer-chassis',
      },
      {
        title: 'รายงานโอนย้ายรถ',
        description: 'ส่งออกข้อมูลประวัติการโอนย้ายทั้งหมดเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'blue',
        path: '/stock/report/transfer-excel',
      },
    ]
  },
  {
    title: 'ระบบตรวจสอบและประวัติ',
    items: [
      {
        title: 'รายงานการยกเลิกเอกสารสต๊อก',
        description: 'ตรวจสอบประวัติการยกเลิกเอกสารรับเข้าและโอนย้ายทั้งหมด',
        icon: TbHistory,
        color: 'rose',
        path: '/stock/report/cancellation',
      }
    ]
  }
];

const StockReportHubPage = () => {
  return (
    <div className="space-y-6 p-8">
      {/* 🧾 Dashboard Header Container - McLaren Style */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                <TbChartBar size={32} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-950 tracking-tight">ศูนย์รวมรายงานสต็อกอัจฉริยะ</h1>
                <p className="mt-0.5 text-sm font-bold text-gray-400">Inventory Management & Stock Reporting Intelligence Suite</p>
              </div>
            </div>

            <p className="text-gray-500 text-sm font-medium max-w-xl leading-relaxed mb-8">
              ติดตามทุกการเคลื่อนไหวของสินค้าแบบ Real-time พร้อมระบบวิเคราะห์ข้อมูลและส่งออกข้อมูลระดับพรีเมียม เพื่อการวางแผนสต็อกที่มีประสิทธิภาพ
            </p>

            <div className="flex items-center gap-6">
               <div className="flex flex-col">
                  <span className="text-2xl font-black text-gray-900 leading-none">10+</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Ready Reports</span>
               </div>
               <div className="w-px h-10 bg-gray-200" />
               <div className="flex flex-col">
                  <span className="text-2xl font-black text-gray-900 leading-none">V4</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Design System</span>
               </div>
            </div>
          </div>

          <div className="shrink-0 hidden lg:block">
              <div className="relative p-8 bg-gray-50 border border-gray-100 rounded-[2.5rem] shadow-inner transform rotate-3 hover:rotate-0 transition-all  group/hero-icon">
                  <TbChartBar size={120} className="text-orange-500 opacity-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  <div className="relative z-10 bg-white p-6 rounded-2xl border border-gray-100 shadow-xl">
                      <div className="flex gap-2 mb-4">
                          <div className="w-3 h-3 rounded-full bg-red-400" />
                          <div className="w-3 h-3 rounded-full bg-amber-400" />
                          <div className="w-3 h-3 rounded-full bg-emerald-400" />
                      </div>
                      <div className="space-y-3">
                          <div className="w-32 h-2 bg-gray-100 rounded-full" />
                          <div className="w-24 h-2 bg-gray-100 rounded-full" />
                          <div className="w-40 h-2 bg-orange-500/30 rounded-full" />
                      </div>
                  </div>
              </div>
          </div>
        </div>
      </section>

      {/* Reports Categories */}
      <div className="space-y-12 pb-10 px-2">
          {reportCategories.map((category) => (
            <div key={category.title} className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</h2>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((report) => {
                  const Icon = report.icon;
                  return (
                    <Link
                      key={report.path}
                      to={report.path}
                      className="group bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-2xl hover:shadow-gray-200/50 transition-all   flex flex-col items-start gap-6 relative overflow-hidden h-full"
                    >
                      {/* Decorative Background Icon */}
                      <Icon size={140} className="absolute -bottom-8 -right-8 text-gray-50 opacity-[0.03] group-hover:opacity-[0.08] transition-all   group-hover:-rotate-12" />

                      <div className="p-5 rounded-2xl bg-gray-50 text-gray-400 group-hover:bg-gray-950 group-hover:text-orange-500 transition-all  shadow-inner group-hover:shadow-xl group-hover:shadow-orange-500/20 group-hover:-translate-y-1">
                        <Icon size={32} />
                      </div>

                      <div className="relative z-10 w-full flex-1">
                        <h3 className="text-[20px] font-black text-gray-950 mb-2 leading-tight uppercase tracking-tight transition-colors group-hover:text-orange-600">
                          {report.title}
                        </h3>
                        <p className="text-[13px] font-bold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">
                          {report.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-6 border-t border-gray-50 flex items-center justify-between text-[10px] font-bold text-gray-300 group-hover:text-gray-950 transition-all uppercase tracking-[0.2em]">
                        <span className="flex items-center gap-2">เรียกดูรายงาน <div className="w-1.5 h-1.5 rounded-full bg-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" /></span>
                        <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-all transform group-hover:translate-x-1 shadow-sm">
                            <TbArrowsTransferDown className="-rotate-90" size={16} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      <ScrollToTop />
    </div>
  );
};

export default StockReportHubPage;
