import { TbTruckDelivery, TbBuildingWarehouse, TbArrowsTransferDown, TbTruckReturn, TbMapPin, TbCurrencyBaht, TbHistory, TbTableExport } from 'react-icons/tb';
import { Link } from 'react-router-dom';
import { ScrollToTop } from '../../components';

const reportCategories = [
  {
    title: 'ระบบรับสินค้า (Receiving Reports)',
    items: [
      {
        title: 'รายงานสรุปการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต็อกและตรวจสอบยอดรับรวม',
        icon: TbTruckDelivery,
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
        title: 'รายงานการรับสินค้า (Excel)',
        description: 'ส่งออกข้อมูลการรับสินค้าเข้าสต็อกเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'emerald',
        path: '/stock/report/receive-excel',
      },
    ]
  },
  {
    title: 'ระบบสินค้าคงเหลือ (Inventory Reports)',
    items: [
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า',
        icon: TbBuildingWarehouse,
        color: 'indigo',
        path: '/stock/report/inventory',
      },
      {
        title: 'รายงานสินค้าคงเหลือ (Excel)',
        description: 'ส่งออกข้อมูลยอดคงเหลือปัจจุบันแยกตามคลังเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'indigo',
        path: '/stock/report/inventory-excel',
      },
    ]
  },
  {
    title: 'ระบบการโอนย้าย (Transfer Reports)',
    items: [
      {
        title: 'รายงานการโอนย้ายสินค้าออกจากสาขา',
        description: 'ตรวจสอบการโอนย้ายรถและอุปกรณ์ไปยังสาขาหรือคลังอื่น',
        icon: TbTruckReturn,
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
        title: 'รายงานโอนย้ายรถ (Excel)',
        description: 'ส่งออกข้อมูลประวัติการโอนย้ายทั้งหมดเป็นไฟล์ Excel',
        icon: TbTableExport,
        color: 'blue',
        path: '/stock/report/transfer-excel',
      },
    ]
  }
];

const StockReportHubPage = () => {
  return (
    <>
      <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
        {/* Header Section */}
        <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-accent-600 text-white rounded-2xl shadow-lg shadow-accent-100">
                <TbHistory size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-semibold text-gray-800 tracking-tight">รายงานระบบสต็อกสินค้า</h1>
                <p className="text-gray-500 font-medium mt-1">
                  เลือกดูรายงานที่คุณต้องการตรวจสอบข้อมูลย้อนหลังหรือสรุปยอดรายวัน
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Categories */}
        <div className="space-y-12 pb-10">
          {reportCategories.map((category) => (
            <div key={category.title} className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-[18px] font-bold text-gray-800 tracking-tight">{category.title}</h2>
                <div className="h-px flex-1 bg-gray-200"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {category.items.map((report) => {
                  const Icon = report.icon;
                  const colorClasses: Record<string, string> = {
                    emerald: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600',
                    indigo: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600',
                    amber: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600',
                    blue: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600',
                    rose: 'bg-rose-50 text-rose-600 group-hover:bg-rose-600',
                    violet: 'bg-violet-50 text-violet-600 group-hover:bg-violet-600',
                    teal: 'bg-teal-50 text-teal-600 group-hover:bg-teal-600',
                    orange: 'bg-orange-50 text-orange-600 group-hover:bg-orange-600',
                    cyan: 'bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600',
                    slate: 'bg-slate-50 text-slate-600 group-hover:bg-slate-600',
                  };

                  return (
                    <Link
                      key={report.path}
                      to={report.path}
                      className="group bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-gray-200/60 transition-all duration-300 active:scale-[0.98] flex flex-col items-start gap-5 relative overflow-hidden"
                    >
                      {/* Box effect */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 group-hover:bg-white rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 transition-colors" />

                      <div className={`p-4 rounded-2xl transition-all duration-300 group-hover:text-white group-hover:shadow-lg group-hover:rotate-6 ${colorClasses[report.color]}`}>
                        <Icon size={28} />
                      </div>

                      <div className="relative z-10 w-full">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1.5 transition-colors group-hover:text-accent-700">
                          {report.title}
                        </h3>
                        <p className="text-sm font-medium text-gray-500 leading-relaxed">
                          {report.description}
                        </p>
                      </div>

                      <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-accent-600 transition-colors uppercase tracking-[0.1em]">
                        <span>เรียกดูรายงาน</span>
                        <TbArrowsTransferDown className="opacity-0 group-hover:opacity-100 -rotate-90 transition-all translate-x-4 group-hover:translate-x-0" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <ScrollToTop />
    </>
  );
};

export default StockReportHubPage;
