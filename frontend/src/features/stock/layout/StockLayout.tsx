import { Outlet, useLocation } from 'react-router-dom';
import {
  TbBuildingWarehouse,
  TbCurrencyBaht,
  TbTools,
  TbArrowsTransferDown,
  TbPackage,
  TbArrowBackUp,
  TbFileReport,
  TbGridDots,
} from 'react-icons/tb';
import { FaMagnifyingGlass } from 'react-icons/fa6';
import type { IconType } from 'react-icons';

import { SubNavbar  } from '@/components';

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}

const stockMenuItems: NavMenuItem[] = [
  { id: 'receive', label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, path: '/stock/receive' },
  { id: 'cost', label: 'บันทึกต้นทุนสินค้ารับ', icon: TbCurrencyBaht, path: '/stock/cost' },
  { id: 'repair', label: 'บันทึกต้นทุนค่าซ่อมรถ', icon: TbTools, path: '/stock/repair' },
  { id: 'transfer', label: 'การโอนย้ายสต็อก', icon: TbArrowsTransferDown, path: '/stock/transfer' },
  { id: 'recall', label: 'เรียกคืนรถ', icon: TbArrowBackUp, path: '/stock/recall' },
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

  return (
    <div className="space-y-6">
      {/* Stock Top Navigation Bar */}
      <SubNavbar
        items={stockMenuItems}
        activeId={activeItem?.id}
        title="ระบบจัดการสต็อก"
      />

      {/* Main Content Area */}
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default StockLayout;
