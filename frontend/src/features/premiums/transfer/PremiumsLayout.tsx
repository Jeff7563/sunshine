/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */


import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbGift,
  TbClock,
  TbBox,
  TbPlus,
  TbSettings,
  TbBuildingWarehouse,
  TbCurrencyDollar,
  TbTools,
  TbFileInvoice,
  TbShoppingCart,
  TbFileExport,
  TbTruckReturn,
  TbArrowsRightLeft,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';
<<<<<<< HEAD:frontend/src/features/premiums/PremiumsLayout.tsx
import WarehouseStatusPage from './gift-spare/pages/WarehouseStatusPage';
import InTransitItemsPage from './transfer/in-transit/InTransitItemsPage';
import { SummaryCard, PremiumsPageHeader } from '@/features/premiums/components';
=======
import WarehouseStatusPage from '../gift-spare/pages/WarehouseStatusPage';
import InTransitItemsPage from './in-transit/InTransitItemsPage';
import { SummaryCard } from '@/features/stock/components';
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/transfer/PremiumsLayout.tsx
import { TbSum, TbActivity, TbAlertTriangle } from 'react-icons/tb';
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
      { path: '/premiums/receive', label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse },
      { path: '/premiums/received-cost', label: 'บันทึกต้นทุนสินค้ารับ', icon: TbCurrencyDollar },
      { path: '/premiums/repair-cost', label: 'บันทึกต้นทุนค่าซ่อมรถ', icon: TbTools },
      { path: '/premiums/backdated-tax', label: 'ใบกำกับภาษีย้อนหลัง', icon: TbFileInvoice },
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

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path && location.pathname === item.path) return true;
    return item.children?.some((child) => location.pathname === child.path) ?? false;
  };

  // ค้นหาเมนูและเมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในส่วน Dark Section
  const activeItem = premiumMenuItems.find(item => isMenuActive(item));
  const activeChild = activeItem?.children?.find(child => location.pathname === child.path);
  const activeLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  return (
    <div className="space-y-6">
      {/* Top Navigation Bar (Pill Style - ตามรูปภาพตัวอย่าง) */}
      <nav className="bg-white rounded-full shadow-sm border border-gray-100 flex items-center h-14 overflow-hidden mb-6">
        {/* ส่วนแสดงหน้าปัจจุบัน (Dark Status Section) */}
        <div className="bg-[#0c111d] h-full flex items-center px-8 gap-4 min-w-[240px] shrink-0">
          <div className="w-1 h-5 bg-orange-500 rounded-full" />
          <span className="text-white font-bold text-sm tracking-wide whitespace-nowrap">
            {activeLabel}
          </span>
        </div>

        {/* เมนูหลัก (Main Categories) */}
        <div className="flex-1 flex items-center h-full px-4 overflow-x-auto no-scrollbar">
          <ul className="flex items-center h-full gap-2">
            {premiumMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              return (
                <li key={item.id} className="h-full flex items-center">
                  <Link
                    to={item.path!}
                    className={`flex items-center gap-2 px-4 h-full transition-all duration-200 text-[13px] font-bold whitespace-nowrap group relative
                      ${active ? 'text-orange-600' : 'text-gray-400 hover:text-gray-700'}`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`} />
                    <span>{item.label}</span>
                    {active && (
                      <div className="absolute bottom-0 left-4 right-4 h-[2px] bg-orange-500 rounded-t-full" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      <div className="min-w-0">
        {/* ตรวจสอบว่าเป็นหน้าหลักของหมวดหมู่หรือไม่ (Category Landing View) */}
        {activeItem && activeItem.children && (location.pathname === activeItem.path || location.pathname === '/premiums') ? (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section (Icon, Title, Breadcrumbs) */}
<<<<<<< HEAD:frontend/src/features/premiums/PremiumsLayout.tsx
            <div className="px-4">
              <PremiumsPageHeader
                icon={activeItem.icon}
                title={activeItem.id === 'dashboard' || activeItem.id === 'stock-mgmt-more' 
                  ? 'จัดการสต็อกของแถม + อะไหล่' 
                  : `จัดการสต็อก${activeItem.label}`}
                breadcrumbs={[
                  { label: 'พรีเมียม / ของแถม' },
                  { label: activeItem.label, active: true }
                ]}
              />
=======
            <div className="flex items-center gap-4 px-4">
              <div className="p-3.5 bg-orange-50 rounded-2xl border border-orange-100 shadow-inner">
                <activeItem.icon className="w-6 h-6 text-orange-500" />
              </div>
              <div className="flex flex-col gap-1">
                <h1 className="text-xl font-semibold text-gray-900 tracking-tight leading-none">
                  {activeItem.id === 'dashboard' || activeItem.id === 'stock-mgmt-more'
                    ? 'จัดการสต็อกของแถม + อะไหล่'
                    : `จัดการสต็อก${activeItem.label}`}
                </h1>
                <nav className="flex items-center text-sm text-gray-400 font-bold uppercase tracking-[0.15em]">
                  <span>พรีเมียม</span>
                  <span className="mx-2 text-gray-300">/</span>
                  <span>{activeItem.label.replace('จัดการ', '')}</span>
                  <span className="mx-2 text-gray-300">/</span>
                  <span className="text-orange-500 font-bold">แดชบอร์ดจัดการสต็อก</span>
                </nav>
              </div>
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/transfer/PremiumsLayout.tsx
            </div>

            {/* Stats Summary Cards Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-2">
              <SummaryCard
                icon={TbSum}
                label="จำนวนรายการทั้งหมด"
                value={5}
                unit="รายการ"
                color="blue"
              />
              <SummaryCard
                icon={TbBox}
                label="ยอดคงเหลือรวม"
                value={59}
                unit="ชิ้น"
                color="orange"
              />
              <SummaryCard
                icon={TbActivity}
                label="มูลค่าสต็อกรวม"
                value="50,150"
                unit="฿"
                color="emerald"
              />
              <SummaryCard
                icon={TbAlertTriangle}
                label="สินค้าใกล้หมด"
                value={2}
                unit="รายการ"
                color="rose"
              />
            </div>

            {/* Quick Entry Section */}
            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10">
              <div className="space-y-8">
                <div className="flex items-center gap-3 px-2">
                  <div className="w-1.5 h-5 bg-orange-600 rounded-full" />
                  <h3 className="text-xl font-semibold text-gray-800">บันทึกด่วน</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {activeItem.children.map((child) => {
                    const ChildIcon = child.icon || TbBox;

                    const isWarehouseStatus = child.path === '/premiums/warehouse-status';
                    const isInTransit = child.path === '/premiums/in-transit';
                    const isSectionOnPage = (isWarehouseStatus || isInTransit) && location.pathname === '/premiums/warehouse-status';
                    const targetId = isWarehouseStatus ? 'warehouse-status-section' : 'in-transit-section';

                    const handleClick = (e: React.MouseEvent) => {
                      if (isSectionOnPage) {
                        e.preventDefault();
                        const element = document.getElementById(targetId);
                        if (element) {
                          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }
                    };

                    return (
                      <Link
                        key={child.path}
                        to={child.path}
                        onClick={handleClick}
                        className="group flex flex-col p-8 bg-gradient-to-br from-orange-50/50 to-white border border-orange-100 rounded-[2.5rem] hover:border-orange-300 hover:shadow-2xl hover:shadow-orange-900/5 transition-all duration-300 relative overflow-hidden shadow-sm"
                      >
                        {/* Decorative background element */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />

                        <div className="flex items-center gap-4 mb-6 relative z-10">
                          <div className="p-3.5 bg-orange-100 text-orange-600 rounded-2xl shadow-inner border border-orange-200 group-hover:bg-orange-600 group-hover:text-white transition-all duration-300">
                            <ChildIcon size={24} />
                          </div>
                          <div className="flex flex-col">
                            <h4 className="text-lg font-semibold text-gray-800 leading-tight group-hover:text-orange-700 transition-colors">{child.label}</h4>
                            <span className="text-[10px] font-semibold text-orange-600/60 uppercase tracking-[0.2em] mt-1 group-hover:text-orange-600 transition-colors">Quick Entry</span>
                          </div>
                        </div>

                        <div className="relative z-10">
                          <p className="text-[13px] font-bold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">
                            {isSectionOnPage
                              ? 'คลิกเพื่อเลื่อนไปดูข้อมูลสถานะสต็อกในหน้านี้'
                              : `บันทึกข้อมูลและจัดการรายการ ${child.label} เข้าสู่ระบบพรีเมียม`}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {location.pathname === '/premiums/warehouse-status' && (
              <div className="space-y-12 pb-20">
                <div id="warehouse-status-section" className="scroll-mt-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
                  <WarehouseStatusPage />
                </div>
                <div id="in-transit-section" className="scroll-mt-24 animate-in fade-in slide-in-from-bottom-8 duration-700">
                  <InTransitItemsPage />
                </div>
              </div>
            )}
          </div>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default PremiumsLayout;
