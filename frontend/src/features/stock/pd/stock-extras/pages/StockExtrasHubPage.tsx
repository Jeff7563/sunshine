import { useNavigate, Link } from 'react-router-dom';
import { PageHeader, BodyText, SectionTitle, ScrollToTop } from '@/components';
import { 
  TbGridDots, 
  TbEdit, 
  TbArrowsExchange, 
  TbClipboardList,
  TbChevronRight
} from 'react-icons/tb';

const extrasMenuItems = [
  {
    title: 'แก้ไขรายละเอียดรถ',
    description: 'ปรับปรุงข้อมูลจำเพาะทางเทคนิค เช่น รุ่นย่อย สี และขนาดเครื่องยนต์ให้ถูกต้องตามใบรับรถจริง',
    icon: TbEdit,
    path: '/stock/vehicle-edit/detail',
    colorHex: '#3b82f6', // Blue
    glow: 'rgba(59, 130, 246, 0.12)',
    actionLabel: 'เข้าจัดการรายละเอียดรถ'
  },
  {
    title: 'แก้ไขหมายเลขตัวถัง',
    description: 'เปลี่ยนหมายเลขตัวถัง (VIN) ในกรณีที่มีการบันทึกข้อมูลผิดพลาดจากการรับรถเข้าสต็อกแรกเริ่ม',
    icon: TbArrowsExchange,
    path: '/stock/vehicle-edit/chassis',
    colorHex: '#8b5cf6', // Purple
    glow: 'rgba(139, 92, 246, 0.12)',
    actionLabel: 'เข้าแก้ไขเลขตัวถัง'
  },
  {
    title: 'ตรวจสอบประวัติการยกเลิก',
    description: 'ตรวจสอบเหตุผล ประวัติ และรายละเอียดการยกเลิกเอกสารรับเข้าสต็อกหรือโอนย้ายย้อนหลังทั้งหมด',
    icon: TbClipboardList,
    path: '/stock/extras/cancel-log',
    colorHex: '#f43f5e', // Rose
    glow: 'rgba(244, 63, 94, 0.12)',
    actionLabel: 'เข้าตรวจสอบประวัติ'
  }
];

const StockExtrasHubPage = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-8 p-8 max-w-[1600px] mx-auto w-full">
      {/* Top breadcrumbs and title bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbGridDots}
          title="ส่วนเสริมและระบบตรวจสอบเพิ่มเติม"
          breadcrumbs={[
            { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
            { label: 'เพิ่มเติม', active: true }
          ]}
          className="border-b-0 pb-0"
        />
      </div>

      {/* Main Workspace: Spacious feature cards grid */}
      <div className="space-y-6">
        <div className="max-w-xl">
          <SectionTitle as="h2" className="text-base font-bold text-slate-800 tracking-tight mb-2">
            ฟังก์ชันการจัดการและตรวจสอบระบบ
          </SectionTitle>
          <BodyText className="text-xs text-slate-500 leading-relaxed">
            เลือกใช้งานระบบบันทึกความช่วยเหลือหรือแก้ไขข้อมูลรถยนต์กรณีเร่งด่วน โดยทุกขั้นตอนการบันทึกจะถูกจัดเก็บลงล็อกระบบเพื่อความโปร่งใส
          </BodyText>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {extrasMenuItems.map((item, idx) => {
            const ItemIcon = item.icon;
            return (
              <Link 
                key={idx}
                to={item.path}
                style={{ '--theme-glow': item.glow } as React.CSSProperties}
                className="group relative bg-white rounded-2xl border border-slate-200 p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer hover:border-slate-300 hover:shadow-[0_12px_32px_var(--theme-glow)] hover:-translate-y-0.5"
              >
                <div className="space-y-4">
                  {/* Upper row: icon in dynamic colored box */}
                  <div className="flex items-start justify-between">
                    <div 
                      className="p-3 rounded-xl transition-colors duration-300 text-white shrink-0 shadow-md shadow-slate-100"
                      style={{ backgroundColor: item.colorHex }}
                    >
                      <ItemIcon size={20} />
                    </div>
                  </div>

                  {/* Title and details */}
                  <div className="space-y-1.5">
                    <SectionTitle as="h3" className="text-sm font-bold text-slate-800 tracking-tight transition-colors group-hover:text-primary-500">
                      {item.title}
                    </SectionTitle>
                    <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed">
                      {item.description}
                    </BodyText>
                  </div>
                </div>

                {/* Footer Row action link */}
                <div className="border-t border-slate-100 mt-6 pt-4 flex items-center justify-between text-xs font-bold text-slate-400 group-hover:text-primary-600 transition-all">
                  <BodyText as="span" className="text-xs font-bold text-slate-400 group-hover:text-primary-500">
                    {item.actionLabel}
                  </BodyText>
                  <div className="flex items-center justify-center w-6.5 h-6.5 rounded-lg bg-white border border-slate-200 group-hover:bg-primary-50 group-hover:border-primary-200 text-slate-400 group-hover:text-primary-600 transition-all group-hover:translate-x-0.5">
                    <TbChevronRight size={14} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <ScrollToTop />
    </div>
  );
};

export default StockExtrasHubPage;
