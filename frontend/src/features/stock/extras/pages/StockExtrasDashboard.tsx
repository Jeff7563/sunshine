/**
 * หน้า "เมนูเพิ่มเติม" (Stock Extras Dashboard)
 * ทำหน้าที่: เป็นจุดศูนย์รวมลิงก์ไปยังฟังก์ชันเสริมต่างๆ ของระบบสต็อก เช่น การแก้ไขข้อมูลรถ และรายงานประวัติการยกเลิก
 * ออกแบบมาเป็น Dashboard แบบ Card-based เพื่อให้ง่ายต่อการเข้าถึงฟังก์ชันเฉพาะทาง
 */
import { TbSettings, TbClipboardText, TbEdit, TbExchange, TbLayoutDashboard } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { ScrollToTop } from '../../components';

const StockExtrasDashboard = () => {
  const navigate = useNavigate();

  const sections = [
    {
      id: 'vehicle-data',
      title: 'จัดการข้อมูลรถ',
      subtitle: 'Vehicle Data Management',
      items: [
        { label: 'แก้ไขรายละเอียดรถ', sublabel: 'Model / Color / CC', path: '/stock/vehicle-edit/detail', icon: TbEdit, desc: 'ปรับปรุงข้อมูลรุ่นย่อย สี และขนาดเครื่องยนต์ให้ถูกต้องตามใบคู่มือ' },
        { label: 'แก้ไขเลขตัวถัง', sublabel: 'Change Chassis Number', path: '/stock/vehicle-edit/chassis', icon: TbExchange, desc: 'เปลี่ยนหมายเลขตัวถังในกรณีที่บันทึกข้อมูลผิดพลาดจากการรับเข้า' },
      ]
    },
    {
      id: 'audit-logs',
      title: 'ตรวจสอบระบบ & รายงาน',
      subtitle: 'Audit Logs & Reporting',
      items: [
        { label: 'ตรวจสอบประวัติการยกเลิก', sublabel: 'Void / Cancel Logs', path: '/stock/report/cancel-log', icon: TbClipboardText, desc: 'ตรวจสอบเหตุผลและรายละเอียดการยกเลิกบิลย้อนหลังเพื่อความโปร่งใส' },
      ]
    }
  ];

  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      {/* 🧾 Simplified Header Banner - Like Report Hub */}
      <section className="bg-white rounded-[2rem] border border-gray-100 shadow-sm shadow-gray-200/40 p-8 relative overflow-hidden group">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-orange-200 shrink-0 transform group-hover:rotate-3 transition-transform">
              <TbLayoutDashboard size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-950 tracking-tight uppercase leading-none">เมนูจัดการเพิ่มเติม</h1>
              <p className="text-gray-400 font-bold text-[13px] mt-2 leading-relaxed">ศูนย์รวมเครื่องมือพิเศษสำหรับการจัดการข้อมูลสต็อกเชิงลึก และตรวจสอบความถูกต้อง</p>
            </div>
          </div>

        </div>
      </section>

      {/* 🛠️ Management Cards Grid (No Headers) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
        {sections.flatMap((s) => s.items).map((item, idx) => (
          <button
            key={idx}
            onClick={() => navigate(item.path)}
            className="text-left bg-white rounded-[2rem] border border-gray-100 p-8 hover:border-orange-300 hover:shadow-2xl hover:shadow-orange-200/30 transition-all duration-300 group relative overflow-hidden flex items-center gap-6 shadow-sm"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/40 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity translate-x-1/2 -translate-y-1/2" />

            <div className="p-5 bg-gray-50 text-gray-400 rounded-2xl group-hover:bg-orange-500 group-hover:text-white transition-all duration-300 border border-gray-100 group-hover:border-orange-400 shadow-inner shrink-0 group-hover:rotate-6">
              <item.icon size={28} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-black text-gray-950 group-hover:text-orange-600 transition-colors uppercase tracking-tight truncate">{item.label}</span>
                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest hidden sm:block">| {item.sublabel}</span>
              </div>
              <p className="text-[13px] font-medium text-gray-500 leading-relaxed group-hover:text-gray-600 transition-colors">{item.desc}</p>
            </div>

            <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-400 transition-all duration-300 shadow-sm shrink-0 group-hover:translate-x-1">
              <TbArrowsTransferDown className="-rotate-90" size={20} />
            </div>
          </button>
        ))}
      </div>
      <ScrollToTop />
    </div>
  );
};

export default StockExtrasDashboard;
