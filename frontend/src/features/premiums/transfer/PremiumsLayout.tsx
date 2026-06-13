/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */


import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  TbFileInvoice,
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
    path: '/premiums/receive',
    children: [
      { path: '/premiums/receive', label: 'บันทึกรับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse },
      { path: '/premiums/sales', label: 'ขายสินค้า/ของแถมหน้าร้าน', icon: TbShoppingCart },
      { path: '/premiums/withdrawal', label: 'เบิกสินค้า (Picking Slip)', icon: TbFileExport },
      { path: '/premiums/picking-slip', label: 'บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ', icon: TbFileExport },
      { path: '/premiums/service-return', label: 'บันทึกใบรับคืนสินค้าจากศูนย์บริการ', icon: TbArrowsRightLeft },
      { path: '/premiums/return-vendor', label: 'ส่งคืนผู้จำหน่าย (Return Note)', icon: TbTruckReturn },
      { path: '/premiums/return', label: 'บันทึก/ออกใบกำกับภาษี ค่าอื่นๆ (ไม่ตัดสต็อก)', icon: TbArrowsRightLeft },
      { path: '/premiums/return-exchange', label: '>ใบรับคืนสินค้าจากหน้าร้าน', icon: TbArrowsRightLeft },
      { path: '/premiums/credit-note', label: 'บันทึกรับของคืนจากลูกค้า/ออกใบลดหนี้', icon: TbArrowsRightLeft },
      { path: '/premiums/tax-invoice-stock-cut', label: 'ออกใบกำกับภาษี (ตัดสต็อก)', icon: TbFileInvoice },
    ],
  },
  {
    id: 'stock-mgmt-more',
    label: 'การจัดการสต็อก',
    icon: TbBox,
    path: '/premiums/warehouse-status',
    children: [
      { path: '/premiums/warehouse-status', label: 'สถานะคลังสินค้าทั้งหมด' },
      { path: '/premiums/product-management', label: 'จัดการข้อมูลสินค้า' },
      { path: '/premiums/backlog', label: 'บันทึกจ่ายค้างของแถม' },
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

  const activeChild = activeItem?.children?.find((child) => location.pathname === child.path);
  const displayLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-4">
      {/* Top Navigation Bar (Level 1 & Level 2 Unified Structure) */}
      <nav className="relative z-50 w-full px-8 mt-6">
        <div className="flex flex-col gap-3">
          {/* Level 1: Main Categories */}
          <div className="flex items-stretch bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            {/* Left Section: Dark module title block */}
            <div className="flex items-center gap-3 px-6 bg-gray-950 text-white shrink-0 border-r border-gray-900 rounded-l-2xl select-none">
              <div className="w-1 h-4 bg-orange-500 rounded-full shrink-0" />
              <h3 className="font-bold text-xs tracking-wider uppercase truncate max-w-[200px]">
                {displayLabel}
              </h3>
            </div>

            <ul className="flex items-center flex-1 px-2 overflow-x-auto scrollbar-none">
              {premiumMenuItems.map((item) => {
                const Icon = item.icon;
                const active = isMenuActive(item);

                return (
                  <li key={item.id} className="relative shrink-0">
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-2 px-5 py-4 transition-all duration-200 text-[13px] font-bold whitespace-nowrap rounded-xl group outline-none select-none
                        ${active ? 'text-orange-600 bg-orange-50/50' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-50'}`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors duration-200 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`} />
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

          {/* Level 2: Sub-items (Visible when active parent has children) */}
          {activeItem?.children && (
            <div className="flex items-center bg-gray-50/50 border border-gray-100 rounded-2xl p-1.5 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-300">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-sm shrink-0 mr-2">
                <TbChevronDown className="w-3.5 h-3.5 text-orange-500 rotate-[-90deg]" />
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เมนูย่อย</span>
              </div>
              
              <ul className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {activeItem.children.map((child) => {
                  const ChildIcon = child.icon || TbBox;
                  const isChildActive = location.pathname === child.path;

                  return (
                    <li key={child.path} className="shrink-0">
                      <Link
                        to={child.path}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold transition-all duration-200 whitespace-nowrap
                          ${isChildActive 
                            ? 'bg-orange-600 text-white shadow-md shadow-orange-200' 
                            : 'text-gray-500 hover:bg-white hover:text-orange-600 hover:shadow-sm'}`}
                      >
                        <ChildIcon className={`w-4 h-4 ${isChildActive ? 'text-white' : 'text-gray-400 group-hover:text-orange-500'}`} />
                        <span>{child.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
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
