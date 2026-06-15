import { Link, Outlet } from 'react-router-dom';
import {
  TbArrowLeft,
  TbSearch,
  TbCalendarEvent,
  TbBoxMultiple,
  TbCar,
  TbShoppingCart,
  TbTruckDelivery,
} from 'react-icons/tb';

import SubNavbar, { SubNavbarItem } from '@/components/navigation/SubNavbar';



const inquiryMenuItems: SubNavbarItem[] = [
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
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/inquiry-dashboard"
          className="inline-flex items-center gap-2 rounded-2xl border border-primary-200 bg-white px-4 py-2.5 text-sm font-semibold text-primary-500 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary-50 hover:shadow-md"
        >
          <TbArrowLeft className="h-4 w-4" />
          กลับหน้ารวมเมนูแบบสอบถาม
        </Link>
      </div>

      <SubNavbar items={inquiryMenuItems} title="สอบถามข้อมูลรถ" />

      {/* Main Content Area */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
