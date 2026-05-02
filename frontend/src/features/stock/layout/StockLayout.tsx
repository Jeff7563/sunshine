import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbTruckDelivery,
  TbCurrencyBaht,
  TbTools,
  TbArrowsTransferDown,
  TbPackage,
  TbTruckReturn,
  TbFileReport,
  TbGridDots,
} from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import type { IconType } from 'react-icons';

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}

const stockMenuItems: NavMenuItem[] = [
  { id: 'receive', label: 'รับสินค้าเข้าสต็อก', icon: TbTruckDelivery, path: '/stock/receive' },
  { id: 'cost', label: 'บันทึกต้นทุนสินค้ารับ', icon: TbCurrencyBaht, path: '/stock/cost' },
  { id: 'repair', label: 'บันทึกต้นทุนค่าซ่อมรถ', icon: TbTools, path: '/stock/repair' },
  { id: 'transfer', label: 'การโอนย้ายสต็อก', icon: TbArrowsTransferDown, path: '/stock/transfer' },
  { id: 'recall', label: 'เรียกคืนรถ', icon: TbTruckReturn, path: '/stock/recall' },
  { id: 'report', label: 'รายงาน', icon: TbFileReport, path: '/stock/report' },
  { id: 'extras', label: 'เพิ่มเติม', icon: TbGridDots, path: '/stock/extras' },
  { id: 'inquiry', label: 'สอบถามสต็อก', icon: FaMagnifyingGlass, path: '/stock/inquiry' },
];

const StockLayout = () => {
  const location = useLocation();

  const activeItem = stockMenuItems.find(item => {
    if (item.id === 'transfer') return location.pathname.startsWith('/stock/transfer');
    if (item.id === 'repair') return location.pathname.startsWith('/stock/repair');
    if (item.id === 'recall') return location.pathname.startsWith('/stock/recall');
    if (item.id === 'report') return location.pathname.startsWith('/stock/report') && !location.pathname.includes('cancel-log');
    if (item.id === 'extras') return location.pathname.startsWith('/stock/extras') || location.pathname.startsWith('/stock/vehicle-edit') || location.pathname.includes('cancel-log');
    return location.pathname === item.path;
  });

  const isActive = (item: NavMenuItem) => activeItem?.id === item.id;

  return (
    <div className="space-y-6">
      {/* Stock Top Navigation Bar — No Dropdowns */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 relative z-[40]">
        <div className="flex items-center">
          {/* Brand - McLaren Inspired Style */}
          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all">
            <div className="w-1 h-5 bg-orange-500 rounded-full group-hover:h-6 transition-all" />
            <div className="flex items-center gap-2">
              <TbPackage className="w-5 h-5 text-orange-500" />
              <h3 className="font-bold text-sm whitespace-nowrap tracking-tight">
                {activeItem?.label || 'ระบบจัดการสต็อก'}
              </h3>
            </div>
          </div>

          {/* Menu Items — All direct links, no dropdowns */}
          <ul className="flex items-center flex-1 px-2">
            {stockMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <li key={item.id} className="relative">
                  <Link
                    to={item.path}
                    onClick={() => {
                      if (location.pathname === item.path) {
                        window.dispatchEvent(new CustomEvent('pathname-click', { detail: { path: item.path } }));
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all  text-[13.5px] font-semibold whitespace-nowrap group relative
                      ${active ? 'text-orange-600' : 'text-gray-400 hover:text-gray-900'}`}
                  >
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`} />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default StockLayout;
