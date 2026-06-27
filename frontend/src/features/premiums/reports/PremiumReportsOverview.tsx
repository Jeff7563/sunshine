/**
 * หน้า "ภาพรวมรายงานสต็อกสินค้า" (Premium Reports Overview Page)
 * ทำหน้าที่เป็นหน้าหลัก (Dashboard) สำหรับเข้าถึงรายงานทั้งหมดในระบบสต็อกสินค้าพรีเมียมและอะไหล่
 */
import { Link } from 'react-router-dom';
import { PageTitle, SectionTitle, BodyText, SummaryCard } from '@/features/premiums/components';

import { 
  TbTruckDelivery, 
  TbBox, 
  TbArrowsLeftRight, 
  TbHistory, 
  TbChartBar, 
  TbReceipt, 
  TbArrowBackUp, 
  TbAdjustments, 
  TbHourglassLow, 
  TbConfetti,
  TbChevronRight,
  TbFileText,
  TbFileInvoice,
  TbCurrencyBaht,
  TbAlertTriangle,
  TbChecklist
} from 'react-icons/tb';

const reportList = [
  { id: 'receive', path: 'receive', title: 'รายงานการรับสินค้า', desc: 'ประวัติการรับสินค้าเข้าสต๊อกและตรวจสอบยอดรวม', icon: TbTruckDelivery, color: 'bg-primary-50 text-primary-600' },
  { id: 'stock-balance', path: 'stock-balance', title: 'รายงานสินค้าคงเหลือ', desc: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า', icon: TbBox, color: 'bg-indigo-50 text-indigo-600' },
  { id: 'movement', path: 'movement', title: 'รายงานสต็อกการ์ด แบบค่าเฉลี่ย', desc: 'ติดตามความเคลื่อนไหว เข้า-ออก (Stock Card แบบค่าเฉลี่ย)', icon: TbHistory, color: 'bg-blue-50 text-blue-600' },
  { id: 'transfer', path: 'transfer', title: 'รายงานการโอนย้ายสินค้า', desc: 'ประวัติการโอนย้ายระหว่างคลังและระหว่างสาขา', icon: TbArrowsLeftRight, color: 'bg-cyan-50 text-cyan-600' },
  { id: 'giveaway-trade', path: 'giveaway-trade', title: 'รายงานการค้าของแถม', desc: 'สรุปยอดการจัดซื้อและการแลกเปลี่ยนของแถม', icon: TbReceipt, color: 'bg-amber-50 text-amber-600' },
  { id: 'giveaway-sales', path: 'giveaway-sales', title: 'รายงานการขายสินค้ารายตัว', desc: 'รายงานยอดขายสินค้าแยกรายตัวตามเงื่อนไข', icon: TbChartBar, color: 'bg-purple-50 text-purple-600' },
  { id: 'return-exchange', path: 'return-exchange', title: 'รายงานการคืนสินค้าขายหน้าร้าน', desc: 'ประวัติการรับคืนสินค้าหรือการเปลี่ยนสินค้าชำรุด', icon: TbArrowBackUp, color: 'bg-rose-50 text-rose-600' },
  { id: 'adjustment', path: 'adjustment', title: 'รายงานการปรับปรุงยอดสินค้า', desc: 'การปรับยอดสต็อกเพิ่ม/ลด จากการตรวจนับจริง', icon: TbAdjustments, color: 'bg-slate-50 text-slate-600' },
  { id: 'non-moving', path: 'non-moving', title: 'รายงานสินค้าไม่เคลื่อนไหว', desc: 'วิเคราะห์สินค้าที่ค้างสต็อกนานเกินกำหนด (Aging)', icon: TbHourglassLow, color: 'bg-primary-50 text-primary-600' },
  { id: 'promotion-performance', path: 'promotion-performance', title: 'รายงานผลการใช้โปรโมชัน', desc: 'วิเคราะห์ประสิทธิภาพของแคมเปญต่างๆ', icon: TbConfetti, color: 'text-teal-600' },
];

const PremiumReportsOverview = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Slim Header */}
      <div className="bg-white p-4 sm:p-6 lg:p-8 border border-gray-100 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] shadow-sm flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
            <div className="p-4 bg-[#0f172a] text-primary-500 rounded-2xl shadow-xl">
                <TbFileText size={28} />
            </div>
            <div>
                <PageTitle className="text-2xl font-semibold text-gray-800 tracking-tight">รายงานระบบสต็อกสินค้า</PageTitle>
                <BodyText className="text-[11px] font-medium text-gray-400 uppercase tracking-widest mt-1">Inventory Management Reporting Center</BodyText>
            </div>
        </div>
        <div className="flex items-center gap-3">
             <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">ความพร้อมใช้งาน</span>
             <div className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
        </div>
      </div>

      {/* Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          icon={TbFileInvoice} 
          label="ใบกำกับภาษีทั้งหมด" 
          value="1,240" 
          unit="รายการ" 
          color="orange" 
        />
        <SummaryCard 
          icon={TbCurrencyBaht} 
          label="ยอดรวมรายเดือน" 
          value="450,200" 
          unit="บาท" 
          color="emerald" 
        />
        <SummaryCard 
          icon={TbAlertTriangle} 
          label="รายการรออนุมัติ" 
          value="15" 
          unit="รายการ" 
          color="amber" 
        />
        <SummaryCard 
          icon={TbChecklist} 
          label="รายการเบ็ดเตล็ด" 
          value="85" 
          unit="รายการ" 
          color="blue" 
        />
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reportList.map((report) => (
          <Link
            key={report.id}
            to={report.path}
            className="group bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[32px] border border-gray-100 hover:border-primary-200 hover:shadow-xl transition-all flex flex-col items-start gap-5"
          >
            <div className={`p-4 rounded-2xl shadow-sm group-hover:scale-110 transition-transform ${report.color}`}>
                <report.icon size={26} />
            </div>
            <div className="space-y-2">
                <SectionTitle as="h3" className="text-lg font-semibold text-gray-700 group-hover:text-primary-600 transition-colors">{report.title}</SectionTitle>
                <BodyText className="text-xs font-medium text-gray-400 leading-relaxed">{report.desc}</BodyText>
            </div>
            <div className="mt-auto pt-4 border-t border-gray-50 w-full flex items-center justify-between">
                <span className="text-[10px] font-semibold text-gray-300 group-hover:text-primary-500 uppercase tracking-widest transition-colors">เข้าดูรายงาน</span>
                <TbChevronRight className="text-gray-200 group-hover:text-primary-500 group-hover:translate-x-1 transition-all" size={18} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PremiumReportsOverview;
