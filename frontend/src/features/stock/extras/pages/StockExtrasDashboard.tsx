/**
 * หน้า "เมนูเพิ่มเติม" (Stock Extras Dashboard)
 * ทำหน้าที่: เป็นจุดศูนย์รวมลิงก์ไปยังฟังก์ชันเสริมต่างๆ ของระบบสต็อก เช่น การแก้ไขข้อมูลรถ และรายงานประวัติการยกเลิก
 * ออกแบบมาเป็น Dashboard แบบ Card-based เพื่อให้ง่ายต่อการเข้าถึงฟังก์ชันเฉพาะทาง
 */
import { TbSettings, TbClipboardText, TbEdit, TbExchange, TbLayoutDashboard, TbCar, TbHistory } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { ScrollToTop  } from '@/components';

type ExtraItem = {
  label: string;
  sublabel: string;
  path: string;
  icon: React.ElementType;
  desc: string;
};

type ExtraCategory = {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  tone: {
    softBg: string;
    softBorder: string;
    softText: string;
    iconBg: string;
    iconText: string;
    cardGlow: string;
  };
  items: ExtraItem[];
};

const orangeTone = {
  softBg: 'bg-orange-50',
  softBorder: 'border-orange-200',
  softText: 'text-orange-700',
  iconBg: 'bg-orange-100',
  iconText: 'text-orange-600',
  cardGlow: 'hover:shadow-orange-200/70',
};

const blueTone = {
  softBg: 'bg-blue-50',
  softBorder: 'border-blue-200',
  softText: 'text-blue-700',
  iconBg: 'bg-blue-100',
  iconText: 'text-blue-600',
  cardGlow: 'hover:shadow-blue-200/70',
};

const StockExtrasDashboard = () => {
  const navigate = useNavigate();

  const categories: ExtraCategory[] = [
    {
      id: 'vehicle-data',
      title: 'จัดการข้อมูลรถสต็อก',
      subtitle: 'Vehicle Data Management',
      icon: TbCar,
      tone: orangeTone,
      items: [
        { label: 'แก้ไขรายละเอียดรถ', sublabel: 'Model / Color / CC', path: '/stock/vehicle-edit/detail', icon: TbEdit, desc: 'ปรับปรุงข้อมูลรุ่นย่อย สี และขนาดเครื่องยนต์ให้ถูกต้องตามใบคู่มือรถ' },
        { label: 'แก้ไขหมายเลขตัวถัง', sublabel: 'Change Chassis Number', path: '/stock/vehicle-edit/chassis', icon: TbExchange, desc: 'เปลี่ยนหมายเลขตัวถังในกรณีที่บันทึกข้อมูลผิดพลาดจากการรับเข้าสต็อก' },
      ]
    },
    {
      id: 'audit-logs',
      title: 'ตรวจสอบระบบ & รายงาน',
      subtitle: 'Audit Logs & Reporting',
      icon: TbHistory,
      tone: blueTone,
      items: [
        { label: 'ตรวจสอบประวัติการยกเลิก', sublabel: 'Void / Cancel Logs', path: '/stock/report/cancel-log', icon: TbClipboardText, desc: 'ตรวจสอบเหตุผลและรายละเอียดการยกเลิกบิลย้อนหลังเพื่อความโปร่งใส' },
      ]
    }
  ];

  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)] overflow-hidden">
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-orange-50 rounded-2xl border border-orange-100 text-orange-500 shadow-sm">
              <TbLayoutDashboard size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">เมนูจัดการเพิ่มเติม</h1>
            </div>
          </div>

          <div className="space-y-12">
            {categories.map((category) => (
              <div key={category.id} id={category.id} className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800 tracking-tight px-1 uppercase">{category.title}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {category.items.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm flex flex-col gap-4 h-full"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600`}>
                          <item.icon size={18} />
                        </div>
                        <p className="font-semibold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors leading-tight uppercase">{item.label}</p>
                      </div>
                      <p className="text-[12.5px] font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">{item.desc}</p>
                    </button>
                  ))}
                </div>
                
                {category.id !== categories[categories.length - 1]?.id && (
                  <div className="h-px bg-gray-100 w-full mt-4"></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <ScrollToTop />
    </div>
  );
};

export default StockExtrasDashboard;
