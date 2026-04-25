import { useState } from 'react';
import { 
  TbTruckDelivery, 
  TbBox, 
  TbExchange, 
  TbHistory, 
  TbFileInvoice, 
  TbArrowBackUp, 
  TbAdjustments, 
  TbMoodEmpty,
  TbChartBar,
  TbGift
} from 'react-icons/tb';

// Import the specific report components
import ReceivingReport from './ReceivingReport';
import InventoryBalanceReport from './InventoryBalanceReport';
import MovementReport from './MovementReport';

const reportList = [
  {
    id: 'receive',
    title: 'รายงานรับเข้า',
    description: 'ประวัติการรับสินค้าเข้าสต๊อก',
    icon: TbTruckDelivery,
    color: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  {
    id: 'stock-balance',
    title: 'รายงานสินค้าคงเหลือ',
    description: 'ยอดคงเหลือปัจจุบันแยกตามคลัง',
    icon: TbBox,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  },
  {
    id: 'movement',
    title: 'รายงานการเคลื่อนไหว',
    description: 'ประวัติการ เข้า-ออก สินค้า',
    icon: TbHistory,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  },
  {
    id: 'transfer',
    title: 'รายงานการโอนย้าย',
    description: 'ประวัติการโอนสินค้าระหว่างคลัง/สาขา',
    icon: TbExchange,
    color: 'bg-amber-50 text-amber-600 border-amber-100',
  },
  {
    id: 'giveaway-trade',
    title: 'รายงานการค้าของแถม',
    description: 'ตรวจสอบรายการตัดค้างและประวัติการค้า',
    icon: TbFileInvoice,
    color: 'bg-cyan-50 text-cyan-600 border-cyan-100',
  },
  {
    id: 'giveaway-sales',
    title: 'รายงานขายแถม',
    description: 'รายการของแถมที่จ่ายพร้อมการขาย',
    icon: TbGift,
    color: 'bg-primary-50 text-primary-600 border-primary-100',
  },
  {
    id: 'return-exchange',
    title: 'รายงานบันทึกคืน/เปลี่ยน',
    description: 'ประวัติการคืนหรือเปลี่ยนสินค้า',
    icon: TbArrowBackUp,
    color: 'bg-rose-50 text-rose-600 border-rose-100',
  },
  {
    id: 'adjustment',
    title: 'รายงานการปรับปรุง',
    description: 'ประวัติการปรับสต๊อก เพิ่ม/ลด',
    icon: TbAdjustments,
    color: 'bg-slate-50 text-slate-600 border-slate-100',
  },
  {
    id: 'non-moving',
    title: 'รายงานสินค้าไม่เคลื่อนไหว',
    description: 'สินค้าที่ไม่มีการเบิกจ่ายนาน',
    icon: TbMoodEmpty,
    color: 'bg-violet-50 text-violet-600 border-violet-100',
  },
  {
    id: 'promotion-performance',
    title: 'รายงานผลโปรโมชัน',
    description: 'วิเคราะห์ประสิทธิภาพโปรโมชัน',
    icon: TbChartBar,
    color: 'bg-orange-50 text-orange-600 border-orange-100',
  },
];

const PremiumReportsOverview = () => {
  const [activeReport, setActiveReport] = useState<string | null>(null);

  const renderReportModal = () => {
    switch (activeReport) {
      case 'receive':
        return <ReceivingReport onClose={() => setActiveReport(null)} />;
      case 'stock-balance':
        return <InventoryBalanceReport onClose={() => setActiveReport(null)} />;
      case 'movement':
        return <MovementReport onClose={() => setActiveReport(null)} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-black text-gray-800">รายงานทั้งหมด</h2>
        <p className="mt-1 text-sm text-gray-500">เลือกดูรายงานที่คุณต้องการตรวจสอบข้อมูลย้อนหลังหรือสรุปยอด</p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {reportList.map((report) => (
          <button
            key={report.id}
            onClick={() => setActiveReport(report.id)}
            className="group flex flex-col items-start rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition-all hover:border-primary-200 hover:shadow-md active:scale-95"
          >
            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border ${report.color}`}>
              <report.icon size={24} />
            </div>
            <h3 className="text-base font-bold text-gray-800 group-hover:text-primary-600">{report.title}</h3>
            <p className="mt-1 text-xs text-gray-500">{report.description}</p>
          </button>
        ))}
      </div>

      {/* Render the modal if active */}
      {renderReportModal()}
    </div>
  );
};

export default PremiumReportsOverview;

