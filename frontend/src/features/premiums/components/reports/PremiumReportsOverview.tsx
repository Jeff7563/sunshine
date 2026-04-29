import { Link } from 'react-router-dom';
import { 
  TbTruckDelivery, 
  TbBox, 
  TbArrowsLeftRight, 
  TbHistory, 
  TbSearch, 
  TbMapPin, 
  TbCurrencyBaht, 
  TbTrashX,
  TbArrowDownLeft,
  TbFileDescription,
  TbCalculator
} from 'react-icons/tb';

// --- รายการรายงานทั้งหมดในระบบ (Report Definitions) ---
// ส่วนนี้ใช้สำหรับกำหนดค่าต่างๆ ของรายงานแต่ละประเภท เช่น ชื่อ, คำอธิบาย, ไอคอน และสี
const reportList = [
  {
    id: 'receive-summary',
    title: 'รายงานสรุปการรับสินค้า',
    description: 'ประวัติการรับสินค้าเข้าสต๊อกและตรวจสอบยอดรวม',
    icon: TbTruckDelivery,
    color: 'bg-emerald-50 text-emerald-500',
    path: 'receive'
  },
  {
    id: 'stock-balance',
    title: 'รายงานสินค้าคงเหลือ',
    description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า',
    icon: TbBox,
    color: 'bg-indigo-50 text-indigo-500',
    path: 'stock-balance'
  },
  {
    id: 'transfer-warehouse',
    title: 'รายงานการโอนย้ายระหว่างคลัง',
    description: 'ประวัติการโอนสินค้าคลัง-คลังภายในหน่วยงาน',
    icon: TbArrowsLeftRight,
    color: 'bg-cyan-50 text-cyan-500',
    path: 'transfer'
  },
  {
    id: 'transfer-in',
    title: 'รายงานการรับจากการโอนย้าย',
    description: 'บันทึกการรับรถที่โอนย้ายมาจากสาขาอื่น',
    icon: TbArrowDownLeft,
    color: 'bg-amber-50 text-amber-500',
    path: 'transfer'
  },
  {
    id: 'transfer-chassis',
    title: 'รายงานการโอนย้ายตามตัวถัง',
    description: 'ตรวจสอบเส้นทางการเคลื่อนย้ายรายคันตามเลขตัวถัง',
    icon: TbSearch,
    color: 'bg-blue-50 text-blue-500',
    path: 'transfer'
  },
  {
    id: 'in-transit',
    title: 'รายงานสินค้าระหว่างทาง',
    description: 'รายการรถที่กำลังโอนย้ายและยังไม่ได้รับเข้าคลังปลายทาง',
    icon: TbMapPin,
    color: 'bg-purple-50 text-purple-500',
    path: 'transfer'
  },
  {
    id: 'receive-cost',
    title: 'รายงานรับสินค้า (ราคาทุน)',
    description: 'ตรวจสอบต้นทุนรวมและราคาแยกตามใบกำกับภาษี',
    icon: TbCurrencyBaht,
    color: 'bg-teal-50 text-teal-500',
    path: 'receive'
  },
  {
    id: 'stock-cancel',
    title: 'รายงานการยกเลิกสต็อก',
    description: 'ตรวจสอบประวัติการยกเลิกบิลรับและรายการยกเลิกต่างๆ',
    icon: TbTrashX,
    color: 'bg-rose-50 text-rose-500',
    path: 'adjustment'
  },
  {
    id: 'transfer-audit',
    title: 'รายงานโอนย้าย (ตรวจสอบ)',
    description: 'ตรวจสอบความถูกต้องของการโอนย้ายออกจากสาขา',
    icon: TbFileDescription,
    color: 'bg-slate-50 text-slate-500',
    path: 'transfer'
  },
  {
    id: 'transfer-accounting',
    title: 'รายงานโอนย้าย (บัญชี)',
    description: 'สรุปยอดโอนย้ายสำหรับการตรวจสอบทางบัญชี',
    icon: TbCalculator,
    color: 'bg-orange-50 text-orange-500',
    path: 'transfer'
  },
];

const PremiumReportsOverview = () => {
  return (
    <div className="space-y-12 p-8 bg-[#fafafa] min-h-screen -m-6 animate-in fade-in duration-500">
      {/* --- ส่วนหัวของหน้า (Header Section) --- */}
      <section className="flex items-center gap-6 bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
        <div className="p-4 bg-orange-600 text-white rounded-2xl shadow-lg shadow-orange-600/20 animate-bounce-subtle">
          <TbHistory size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">รายงานระบบสต็อกสินค้า</h1>
          <p className="mt-1 text-sm font-bold text-gray-400 uppercase tracking-widest">เลือกดูรายงานที่คุณต้องการตรวจสอบข้อมูลย้อนหลังหรือสรุปยอด</p>
        </div>
      </section>

      {/* --- ส่วนแสดงการ์ดรายงาน (Grid Section) --- */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
        {reportList.map((report, index) => (
          <Link
            key={report.id}
            to={report.path}
            className="group relative flex flex-col items-start rounded-[32px] bg-white p-8 text-left border border-transparent hover:border-orange-100 hover:shadow-2xl hover:shadow-orange-900/5 transition-all duration-300 hover:-translate-y-1 animate-in slide-in-from-bottom-4 duration-500"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {/* กล่องไอคอน (Icon Box) */}
            <div className={`mb-6 flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${report.color}`}>
              <report.icon size={20} />
            </div>

            {/* ข้อมูลเนื้อหา (Content) */}
            <div className="space-y-3 mb-10">
              <h3 className="text-lg font-black text-gray-800 group-hover:text-orange-600 transition-colors leading-tight">
                {report.title}
              </h3>
              <p className="text-xs font-bold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">
                {report.description}
              </p>
            </div>

            {/* ส่วนท้ายของการ์ด (Bottom Link) */}
            <div className="mt-auto w-full pt-4 border-t border-gray-50 flex items-center justify-between">
              <span className="text-[10px] font-black text-gray-300 group-hover:text-orange-500 tracking-[0.2em] transition-colors uppercase">
                View Report
              </span>
              <TbArrowDownLeft size={14} className="text-gray-200 group-hover:text-orange-500 -rotate-135 transition-all" />
            </div>

            {/* เอฟเฟกต์สีพื้นหลังตอน Hover */}
            <div className="absolute inset-0 rounded-[32px] bg-gradient-to-br from-orange-500/0 to-orange-500/0 group-hover:to-orange-500/[0.02] transition-all pointer-events-none" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PremiumReportsOverview;

