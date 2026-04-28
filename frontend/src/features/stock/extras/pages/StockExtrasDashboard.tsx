import { TbSettings, TbClipboardText, TbEdit, TbExchange, TbLayoutDashboard } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components';

const StockExtrasDashboard = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: 'จัดการข้อมูลรถ',
      subtitle: 'แก้ไขรายละเอียด และข้อมูลทางเทคนิคของรถ',
      icon: TbSettings,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      hover: 'hover:border-blue-300 hover:shadow-blue-500/10',
      items: [
        { label: 'แก้ไขรายละเอียดรถ (Model/Color/CC)', path: '/stock/vehicle-edit/detail', icon: TbEdit },
        { label: 'แก้ไขเลขตัวถัง (Change Chassis)', path: '/stock/vehicle-edit/chassis', icon: TbExchange },
      ]
    },
    {
      title: 'ตรวจสอบระบบ & รายงาน',
      subtitle: 'ดูประวัติการยกเลิก และตรวจสอบความถูกต้องของข้อมูล',
      icon: TbClipboardText,
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      hover: 'hover:border-purple-300 hover:shadow-purple-500/10',
      items: [
        { label: 'ตรวจสอบประวัติการยกเลิก (Void Logs)', path: '/stock/report/cancel-log', icon: TbClipboardText },
      ]
    }
  ];

  return (
    <div className="animate-in fade-in duration-500 space-y-8">
      <PageHeader 
        icon={TbLayoutDashboard} 
        title="เมนูเพิ่มเติม" 
        breadcrumbs={[{ label: 'สต็อกสินค้า' }, { label: 'เพิ่มเติม', active: true }]} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {actions.map((section, idx) => (
          <div key={idx} className={`bg-white rounded-[40px] border border-gray-100 p-10 shadow-xl shadow-gray-200/20 relative overflow-hidden transition-all ${section.hover}`}>
            <div className="absolute top-0 right-0 w-48 h-48 bg-gray-50 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
            
            <div className="relative z-10">
              <div className="flex items-center gap-5 mb-8">
                <div className={`p-4 rounded-3xl border shadow-sm ${section.color}`}>
                  <section.icon size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800 tracking-tight">{section.title}</h3>
                  <p className="text-sm font-medium text-gray-400 mt-1">{section.subtitle}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {section.items.map((item, iidx) => (
                  <button
                    key={iidx}
                    onClick={() => navigate(item.path)}
                    className="flex items-center justify-between group p-6 rounded-[28px] border border-gray-50 bg-gray-50/30 hover:bg-white hover:border-indigo-200 hover:shadow-lg transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 bg-white rounded-xl text-gray-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all border border-gray-100 group-hover:border-indigo-100 shadow-sm">
                        <item.icon size={20} />
                      </div>
                      <span className="font-bold text-gray-600 group-hover:text-gray-900 transition-colors uppercase tracking-tight text-sm">
                        {item.label}
                      </span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center text-gray-300 group-hover:text-indigo-500 group-hover:border-indigo-200 group-hover:bg-indigo-50 shadow-sm transition-all">
                      →
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[40px] bg-gradient-to-br from-indigo-600 to-indigo-800 p-12 text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl opacity-20 translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h4 className="text-2xl font-bold tracking-tight">ต้องการความช่วยเหลือ?</h4>
            <p className="text-indigo-100/70 mt-2 font-medium">หากพบปัญหาการใช้งาน หรือต้องการฟีเจอร์เพิ่มเติม ติดต่อทีมพัฒนาระบบเพื่อขอรับการดูแล</p>
          </div>
          <button className="px-8 py-4 bg-white text-indigo-700 rounded-2xl font-black shadow-lg hover:shadow-xl hover:scale-105 transition-all">
            แจ้งปัญหาการใช้งาน
          </button>
        </div>
      </div>
    </div>
  );
};

export default StockExtrasDashboard;
