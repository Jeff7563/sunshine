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
    label: 'เธ•เธฒเธกเธขเธตเนเธซเนเธญ เธฃเธธเนเธ เนเธเธ เธชเธต',
    icon: TbSearch,
    path: '/inquiry',
  },
  {
    id: 'inquiry-by-receiving-date',
    label: 'เธ•เธฒเธกเธงเธฑเธเธ—เธตเนเธฃเธฑเธเธชเธดเธเธเนเธฒ',
    icon: TbCalendarEvent,
    path: '/inquiry/by-receiving-date',
  },
  {
    id: 'stock-on-date',
    label: 'เธฃเธ–เธ—เธตเนเธกเธตเธญเธขเธนเนเนเธเธชเธ•เนเธญเธ เธ“ เธงเธฑเธเธ—เธตเน',
    icon: TbBoxMultiple,
    path: '/inquiry/stock-on-date',
  },
  {
    id: 'inquiry-vehicle-stock',
    label: 'เธชเธญเธเธ–เธฒเธกเธชเธ•เนเธญเธเธ•เธฒเธกเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ, เน€เธฅเธเธ—เธฐเน€เธเธตเธขเธ',
    icon: TbCar,
    path: '/inquiry/vehicle-stock',
  },
  {
    id: 'inquiry-sellable-stock',
    label: 'เธฃเธ–เธ—เธตเนเธกเธตเธญเธขเธนเนเนเธเธชเธ•เนเธญเธเธ—เธตเนเธชเธฒเธกเธฒเธฃเธ–เธเธฒเธขเนเธ”เน',
    icon: TbShoppingCart,
    path: '/inquiry/sellable-stock',
  },
  {
    id: 'inquiry-in-transit',
    label: 'เธชเธญเธเธ–เธฒเธกเธชเธดเธเธเนเธฒเธฃเธฐเธซเธงเนเธฒเธเธ—เธฒเธ',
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
          เธเธฅเธฑเธเธซเธเนเธฒเธฃเธงเธกเน€เธกเธเธนเนเธเธเธชเธญเธเธ–เธฒเธก
        </Link>
      </div>

      <SubNavbar items={inquiryMenuItems} title="เธชเธญเธเธ–เธฒเธกเธเนเธญเธกเธนเธฅเธฃเธ–" />

      {/* Main Content Area */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
