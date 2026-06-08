/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */


import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  TbGift,
  TbClock,
  TbBox,
  TbPlus,
  TbSettings,
  TbBuildingWarehouse,
  TbShoppingCart,
  TbFileExport,
  TbTruckReturn,
  TbArrowsRightLeft,
  TbChevronDown,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';
import ProductManagementPage from '@/features/premiums/product-management/pages/ProductManagementPage';
interface SubMenuItem {
  path: string;
  label: string;
  icon?: IconType;
}

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  children?: SubMenuItem[];
  path?: string;
}

const premiumMenuItems: NavMenuItem[] = [
  {
    id: 'dashboard',
    label: 'สต๊อกสินค้า',
    icon: TbBox,
    path: '/premiums',
  },
  {
    id: 'quick-record',
    label: 'จัดการของแถม',
    icon: TbPlus,
    path: '/premiums', // Default to dashboard where the views are
    children: [
      { path: '/premiums/receive', label: 'บันทึกรับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse },
      { path: '/premiums/sales', label: 'ขายสินค้า/ของแถมหน้าร้าน', icon: TbShoppingCart },
      { path: '/premiums/withdrawal', label: 'เบิกสินค้า (Picking Slip)', icon: TbFileExport },
      { path: '/premiums/return-vendor', label: 'ส่งคืนผู้จำหน่าย (Return Note)', icon: TbTruckReturn },
      { path: '/premiums/return-exchange', label: 'รับคืน/เปลี่ยนสินค้า', icon: TbArrowsRightLeft },
    ],
  },
  {
    id: 'stock-mgmt-more',
    label: 'การจัดการสต็อก',
    icon: TbBox,
    path: '/premiums/warehouse-status',
    children: [
      { path: '/premiums/backlog', label: 'บันทึกจ่ายค้างของแถม' },
      { path: '/premiums/warehouse-status', label: 'สถานะคลังสินค้าทั้งหมด' },
      { path: '/premiums/transfer', label: 'โอนย้ายของแถมระหว่างคลัง' },
      { path: '/premiums/depreciation', label: 'บันทึกค่าเสื่อมสภาพ' },
      { path: '/premiums/in-transit', label: 'รายการสินค้าระหว่างทาง' },
      { path: '/premiums/adjustment', label: 'ปรับปรุงสต๊อก (Adjustment)' },
      { path: '/premiums/price-update', label: 'บันทึกราคาขายใหม่' },
    ],
  },
  {
    id: 'promotions',
    label: 'โปรโมชันการขาย',
    icon: TbGift,
    path: '/premiums/promotions',
  },
  {
    id: 'reports',
    label: 'รายงาน',
    icon: TbClock,
    path: '/premiums/reports',
    children: [
      { path: '/premiums/reports/receive', label: 'รายงานรับเข้า' },
      { path: '/premiums/reports/stock-balance', label: 'รายงานสินค้าคงเหลือ' },
      { path: '/premiums/reports/movement', label: 'รายงานการเคลื่อนไหว' },
      { path: '/premiums/reports/transfer', label: 'รายงานการโอนย้าย' },
      { path: '/premiums/reports/giveaway-trade', label: 'รายงานการค้าของแถม' },
      { path: '/premiums/reports/giveaway-sales', label: 'รายงานขายแถม' },
      { path: '/premiums/reports/return-exchange', label: 'รายงานคืน/เปลี่ยน' },
      { path: '/premiums/reports/adjustment', label: 'รายงานการปรับปรุง' },
      { path: '/premiums/reports/non-moving', label: 'รายงานสินค้าที่ไม่เคลื่อนไหว' },
      { path: '/premiums/reports/promotion-performance', label: 'รายงานผลโปรโมชัน' },
    ],
  },
  {
    id: 'setup',
    label: 'ตั้งค่าระบบ',
    icon: TbSettings,
    path: '/premiums/setup/brands',
    children: [
      { path: '/premiums/setup/brands', label: 'Setup ยี่ห้อสินค้า' },
      { path: '/premiums/setup/product-groups', label: 'Setup กลุ่มสินค้า' },
      { path: '/premiums/setup/product-master', label: 'แฟ้มสินค้าหลัก' },
      { path: '/premiums/setup/product-branch', label: 'แฟ้มสินค้าเฉพาะสาขา' },
    ],
  },
];

const PremiumsLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [headingMenuOpen, setHeadingMenuOpen] = useState(false);

  // อ่าน query string เพื่อรองรับการแสดงมุมมองพิเศษ เช่น ?view=management
  const query = new URLSearchParams(location.search);
  const viewMode = query.get('view') || '';

  const isMenuActive = (item: NavMenuItem) => {
    if (item.children?.some((child) => location.pathname === child.path)) return true;
    if (item.path && location.pathname === item.path) {
      if (item.children) return true;
      return !premiumMenuItems.some((other) => other.children && other.path === location.pathname);
    }
    return false;
  };

  // ค้นหาเมนูและเมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในส่วน Dark Section
  const activeItem = premiumMenuItems.find((item) => item.children?.some((child) => location.pathname === child.path))
    || premiumMenuItems.find((item) => item.path === location.pathname && item.children)
    || premiumMenuItems.find((item) => item.path === location.pathname && !item.children);
  const activeLabel = activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-6">
      {/* Top Navigation Bar (Pill Style - ตามรูปภาพตัวอย่าง) */}
      <nav className="relative z-50 w-full px-8 mt-6 mb-4">
        <div className="flex items-stretch bg-white border border-gray-100 rounded-2xl shadow-sm overflow-visible">
          <div className="relative flex items-center gap-3 px-6 bg-gray-950 text-white shrink-0 border-r border-gray-900 rounded-l-2xl select-none">
            <div className="w-1 h-4 bg-orange-500 rounded-full shrink-0" />
            <button
              type="button"
              onClick={() => setHeadingMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 text-white font-bold text-sm tracking-wide whitespace-nowrap cursor-pointer"
            >
              <span>{activeLabel}</span>
              <TbChevronDown className="w-4 h-4 text-white" />
            </button>

            {headingMenuOpen && activeItem?.children && (
              <div className="absolute left-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl pointer-events-auto">
                <div className="divide-y divide-gray-100">
                  {activeItem.children.map((child) => {
                    const ChildIcon = child.icon || TbBox;
                    return (
                      <Link
                        key={child.path}
                        to={child.path}
                        onClick={() => setHeadingMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                          <ChildIcon className="h-4 w-4" />
                        </span>
                        <span>{child.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <ul className="flex items-center flex-1 px-2 overflow-x-auto scrollbar-none">
            {premiumMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              return (
                <li key={item.id} className="relative shrink-0">
                  <Link
                    to={item.path!}
                    className={`flex items-center gap-2 px-4 py-3.5 transition-colors duration-150 text-[13px] font-semibold whitespace-nowrap rounded-2xl group outline-none select-none
                      ${active ? 'text-orange-600 bg-orange-50' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
                  >
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors duration-150 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`} />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-orange-500 rounded-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="min-w-0">
        {viewMode === 'management' ? (
          <div className="p-6">
            <ProductManagementPage onBack={() => navigate('/premiums')} />
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default PremiumsLayout;
