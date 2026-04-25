/**
 * หน้า "ภาพรวมรายงานของแถม" (Premium Reports Overview)
 * ทำหน้าที่:
 * 1. ศูนย์รวมเมนูรายงานทั้งหมดที่เกี่ยวกับของแถมและอะไหล่
 * 2. แสดงสถิติเบื้องต้นและทางลัด (Quick Links) เข้าสู่รายงานประเภทต่างๆ
 * 3. ออกแบบให้เป็น Dashboard เพื่อการเข้าถึงข้อมูลรายงานที่รวดเร็ว
 */
import { Link } from 'react-router-dom';
import { premiumReportDefinitions } from './reportDefinitions';

const PremiumReportsOverview = () => {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-black text-gray-800">รายงานทั้งหมด</h2>
        <p className="mt-1 text-sm text-gray-500">เลือกดูรายงานที่คุณต้องการตรวจสอบข้อมูลย้อนหลังหรือสรุปยอด</p>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {premiumReportDefinitions.map((report) => (
          <Link
            key={report.id}
            to={report.path}
            className="group flex flex-col items-start rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition-all hover:border-primary-200 hover:shadow-md active:scale-95"
          >
            <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl border ${report.color}`}>
              <report.icon size={24} />
            </div>
            <h3 className="text-base font-bold text-gray-800 group-hover:text-primary-600">{report.title}</h3>
            <p className="mt-1 text-xs text-gray-500">{report.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PremiumReportsOverview;
