import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbArrowLeft,
  TbSearch,
  TbCalendarEvent,
  TbBoxMultiple,
  TbCar,
  TbShoppingCart,
  TbTruckDelivery,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}

const inquiryMenuItems: NavMenuItem[] = [
  {
    id: 'inquiry-by-conditions',
    label: 'ตามยี่ห้อ รุ่น แบบ สี',
    icon: TbSearch,
    path: '/inquiry',
  },
  {
    id: 'inquiry-by-receiving-date',
    label: 'ตามวันที่รับสินค้า',
    icon: TbCalendarEvent,
    path: '/inquiry/by-receiving-date',
  },
  {
    id: 'stock-on-date',
    label: 'รถที่มีอยู่ในสต็อก ณ วันที่',
    icon: TbBoxMultiple,
    path: '/inquiry/stock-on-date',
  },
  {
    id: 'inquiry-vehicle-stock',
    label: 'สอบถามสต็อกตามเลขตัวถัง, เลขทะเบียน',
    icon: TbCar,
    path: '/inquiry/vehicle-stock',
  },
  {
    id: 'inquiry-sellable-stock',
    label: 'รถที่มีอยู่ในสต็อกที่สามารถขายได้',
    icon: TbShoppingCart,
    path: '/inquiry/sellable-stock',
  },
  {
    id: 'inquiry-in-transit',
    label: 'สอบถามสินค้าระหว่างทาง',
    icon: TbTruckDelivery,
    path: '/inquiry/in-transit',
  },
];

const TabNavigation = () => {
  const location = useLocation();

  const isMenuActive = (item: NavMenuItem) => {
    return location.pathname === item.path;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/inquiry-dashboard"
          className="inline-flex items-center gap-2 rounded-2xl border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-orangeUKH shadow-sm transition-all hover:-translate-y-0.5 hover:bg-orange-50 hover:shadow-md"
        >
          <TbArrowLeft className="h-4 w-4" />
          กลับหน้ารวมเมนูแบบสอบถาม
        </Link>

        <div className="hidden text-sm font-medium text-gray-400 md:block">Inquiry Menu</div>
      </div>

      {/* Inquiry Top Navigation Bar */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center">
          {/* Brand */}
          <div className="flex items-center gap-2 px-5 py-3 border-r border-gray-100 bg-gradient-to-r from-primary-50 to-primary-50 rounded-l-2xl">
            <TbSearch className="w-5 h-5 text-primary-500" />
            <h3 className="font-bold text-gray-800 text-sm whitespace-nowrap">สอบถามข้อมูลรถ</h3>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {inquiryMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);

              return (
                <li key={item.id} className="relative">
                  <Link
                    to={item.path}
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative
                      ${active
                        ? 'text-primary-700'
                        : 'text-gray-500 hover:text-gray-900'
                      }`}
                  >
                    <Icon
                      className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-600'
                        }`}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-400 rounded-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
