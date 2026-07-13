/**
 * หน้า "ภาพรวมรายงานสต็อกสินค้า" (Premium Reports Overview Page)
 * ทำหน้าที่เป็นหน้าหลัก (Dashboard) สำหรับเข้าถึงรายงานทั้งหมดในระบบสต็อกสินค้าพรีเมียมและอะไหล่
 */
import { Link, useNavigate } from 'react-router-dom';
import { PremiumsPageHeader, SectionTitle, BodyText, SummaryCard } from '@/features/premiums/components';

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
  TbChecklist,
  TbChartDots3,
} from 'react-icons/tb';

const reportList = [
  { id: 'receive', path: 'receive', title: 'รายงานการรับสินค้า', desc: 'ประวัติการรับสินค้าเข้าสต๊อกและตรวจสอบยอดรวม', icon: TbTruckDelivery, color: 'bg-primary-50 text-primary-600' },
  { id: 'stock-balance', path: 'stock-balance', title: 'รายงานสินค้าคงเหลือ', desc: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า', icon: TbBox, color: 'bg-indigo-50 text-indigo-600' },
  { id: 'movement', path: 'movement', title: 'รายงานสต็อกการ์ด แบบค่าเฉลี่ย', desc: 'ติดตามความเคลื่อนไหว เข้า-ออก (Stock Card แบบค่าเฉลี่ย)', icon: TbHistory, color: 'bg-blue-50 text-blue-600' },
  { id: 'movement-summary', path: 'movement-summary', title: 'รายงานสรุปความเคลื่อนไหว', desc: 'สรุปยอดเข้า-ออกของสินค้าตามช่วงเวลา', icon: TbChartDots3, color: 'bg-sky-50 text-sky-600' },
  { id: 'transfer', path: 'transfer', title: 'รายงานการโอนย้ายสินค้า', desc: 'ประวัติการโอนย้ายระหว่างคลังและระหว่างสาขา', icon: TbArrowsLeftRight, color: 'bg-cyan-50 text-cyan-600' },
  { id: 'giveaway-trade', path: 'giveaway-trade', title: 'รายงานการค้าของแถม', desc: 'สรุปยอดการจัดซื้อและการแลกเปลี่ยนของแถม', icon: TbReceipt, color: 'bg-amber-50 text-amber-600' },
  { id: 'giveaway-sales', path: 'giveaway-sales', title: 'รายงานการขายสินค้ารายตัว', desc: 'รายงานยอดขายสินค้าแยกรายตัวตามเงื่อนไข', icon: TbChartBar, color: 'bg-purple-50 text-purple-600' },
  { id: 'return-exchange', path: 'return-exchange', title: 'รายงานการคืนสินค้าขายหน้าร้าน', desc: 'ประวัติการรับคืนสินค้าหรือการเปลี่ยนสินค้าชำรุด', icon: TbArrowBackUp, color: 'bg-rose-50 text-rose-600' },
  { id: 'adjustment', path: 'adjustment', title: 'รายงานการปรับปรุงยอดสินค้า', desc: 'การปรับยอดสต็อกเพิ่ม/ลด จากการตรวจนับจริง', icon: TbAdjustments, color: 'bg-slate-50 text-slate-600' },
  { id: 'non-moving', path: 'non-moving', title: 'รายงานสินค้าไม่เคลื่อนไหว', desc: 'วิเคราะห์สินค้าที่ค้างสต็อกนานเกินกำหนด (Aging)', icon: TbHourglassLow, color: 'bg-primary-50 text-primary-600' },
  { id: 'promotion-performance', path: 'promotion-performance', title: 'รายงานผลการใช้โปรโมชัน', desc: 'วิเคราะห์ประสิทธิภาพของแคมเปญต่างๆ', icon: TbConfetti, color: 'bg-teal-50 text-teal-600' },
];

const PremiumReportsOverview = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 lg:rounded-[2rem] lg:p-8">
        <PremiumsPageHeader
          icon={TbFileText}
          title="รายงานระบบสต็อกสินค้า"
          breadcrumbs={[
            { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
            { label: 'รายงาน', active: true },
          ]}
          onBack={() => navigate('/premiums')}
        />
        <BodyText className="mt-2 text-[11px] font-medium uppercase tracking-widest text-gray-400">
          Inventory Management Reporting Center
        </BodyText>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reportList.map((report) => (
          <Link
            key={report.id}
            to={report.path}
            className="group flex flex-col items-start gap-5 rounded-2xl border border-gray-100 bg-white p-4 transition-all hover:border-primary-200 hover:shadow-xl sm:rounded-[32px] sm:p-6 lg:p-8"
          >
            <div className={`rounded-2xl p-4 shadow-sm transition-transform group-hover:scale-110 ${report.color}`}>
              <report.icon size={26} />
            </div>
            <div className="space-y-2">
              <SectionTitle as="h3" className="text-lg font-semibold text-gray-700 transition-colors group-hover:text-primary-600">
                {report.title}
              </SectionTitle>
              <BodyText className="text-xs font-medium leading-relaxed text-gray-400">{report.desc}</BodyText>
            </div>
            <div className="mt-auto flex w-full items-center justify-between border-t border-gray-50 pt-4">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-300 transition-colors group-hover:text-primary-500">
                เข้าดูรายงาน
              </span>
              <TbChevronRight className="text-gray-200 transition-all group-hover:translate-x-1 group-hover:text-primary-500" size={18} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PremiumReportsOverview;
