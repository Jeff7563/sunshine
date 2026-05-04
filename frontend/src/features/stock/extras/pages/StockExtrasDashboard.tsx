/**
 * หน้า "เมนูเพิ่มเติม" (Stock Extras Dashboard)
 * ทำหน้าที่: เป็นจุดศูนย์รวมลิงก์ไปยังฟังก์ชันเสริมต่างๆ ของระบบสต็อก เช่น การแก้ไขข้อมูลรถ และรายงานประวัติการยกเลิก
 * ออกแบบมาเป็น Dashboard แบบ Card-based เพื่อให้ง่ายต่อการเข้าถึงฟังก์ชันเฉพาะทาง
 */
import { TbSettings, TbClipboardText, TbEdit, TbExchange, TbLayoutDashboard } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { PageHeader, ScrollToTop } from '../../components';

const StockExtrasDashboard = () => {
  const navigate = useNavigate();

  const sections = [
    {
      title: 'จัดการข้อมูลรถ',
      subtitle: 'แก้ไขรายละเอียด และข้อมูลทางเทคนิคของรถ',
      icon: TbSettings,
      items: [
        { label: 'แก้ไขรายละเอียดรถ (Model/Color/CC)', path: '/stock/vehicle-edit/detail', icon: TbEdit, desc: 'ปรับปรุงข้อมูลรุ่นย่อย สี และขนาดเครื่องยนต์ให้ถูกต้อง' },
        { label: 'แก้ไขเลขตัวถัง (Change Chassis)', path: '/stock/vehicle-edit/chassis', icon: TbExchange, desc: 'เปลี่ยนหมายเลขตัวถังในกรณีที่บันทึกข้อมูลผิดพลาด' },
      ]
    },
    {
      title: 'ตรวจสอบระบบ & รายงาน',
      subtitle: 'ดูประวัติการยกเลิก และตรวจสอบความถูกต้องของข้อมูล',
      icon: TbClipboardText,
      items: [
        { label: 'ตรวจสอบประวัติการยกเลิก (Void Logs)', path: '/stock/report/cancel-log', icon: TbClipboardText, desc: 'ตรวจสอบเหตุผลและรายละเอียดการยกเลิกบิลย้อนหลัง' },
      ]
    }
  ];

  return (
    <div className="space-y-6 p-8">
      {/* 🧾 Dashboard Header Container - McLaren Style */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
              <TbLayoutDashboard size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">เมนูจัดการเพิ่มเติม</h1>
              <p className="mt-0.5 text-sm font-medium text-gray-400">Inventory Management / Advanced Utilities & Extras</p>
            </div>
          </div>

          <p className="text-gray-500 text-sm font-medium max-w-xl leading-relaxed">
            ศูนย์รวมเครื่องมือพิเศษสำหรับการจัดการข้อมูลสต็อกเชิงลึก แก้ไขรายละเอียด และตรวจสอบความถูกต้องของระบบทั้งหมดในที่เดียว
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-6">
            <div className="flex items-center gap-4 px-2">
              <div className="p-2 bg-gray-950 rounded-lg text-orange-500 shadow-lg border border-gray-800">
                <section.icon size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 tracking-tight">{section.title}</h3>
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{section.subtitle}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {section.items.map((item, iidx) => (
                <button
                  key={iidx}
                  onClick={() => navigate(item.path)}
                  className="text-left rounded-3xl border border-gray-100 bg-white p-8 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-200/20 transition-all  group relative overflow-hidden shadow-sm"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity translate-x-1/2 -translate-y-1/2" />
                  
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="p-4 bg-gray-50 text-gray-400 rounded-2xl group-hover:bg-gray-950 group-hover:text-orange-500 transition-all border border-gray-100 group-hover:border-gray-800 shadow-inner">
                      <item.icon size={24} />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-950 text-[16px] group-hover:text-orange-600 transition-colors uppercase tracking-tight">{item.label}</p>
                      <p className="text-[12px] font-bold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors mt-1">{item.desc}</p>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-300 group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-600 transition-all shadow-sm">
                      →
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <ScrollToTop />
    </div>
  );
};

export default StockExtrasDashboard;
