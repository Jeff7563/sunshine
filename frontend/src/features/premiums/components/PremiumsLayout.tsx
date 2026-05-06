/**
 * หน้า Layout หลักของระบบจัดการของแถม
 * ทำหน้าที่จัดการแถบนำทางด้านบน (Top Navigation) และเป็นโครงสร้างหลักสำหรับหน้าย่อยอื่นๆ ในฟีเจอร์ Premiums
 */
import { useState, useRef, useEffect } from 'react';
import ActionSpeedDial from '@/features/stock/components/ActionSpeedDial';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbGift,
  TbClock,
  TbChevronDown,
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
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const menuRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path && location.pathname === item.path) return true;
    return item.children?.some((child) => location.pathname === child.path) ?? false;
  };

  // ค้นหาเมนูและเมนูย่อยที่กำลังใช้งานอยู่ เพื่อนำมาแสดงในส่วน Dark Section
  const activeItem = premiumMenuItems.find(item => isMenuActive(item));
  const activeChild = activeItem?.children?.find(child => location.pathname === child.path);
  const activeLabel = activeChild?.label || activeItem?.label || 'จัดการของแถม';

  // ลบ logic การจัดการ dropdown เนื่องจากเราจะแสดงเมนูย่อยออกมาด้านนอกทั้งหมด

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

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

      {/* Main Content Area (แสดงปุ่มในหน้าแทนเมนูย่อยตามรูปภาพ) */}
      <div className="min-w-0">
        {/* ตรวจสอบว่าเป็นหน้าหลักของหมวดหมู่หรือไม่ (Category Landing View) */}
        {activeItem && activeItem.children && (location.pathname === activeItem.path || location.pathname === '/premiums') ? (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-5 mb-10">
              <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100 shadow-inner">
                <activeItem.icon className="w-8 h-8 text-orange-600" />
              </div>
              <h1 className="text-2xl font-black text-gray-800 tracking-tight">{activeItem.label}</h1>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-1 h-5 bg-orange-500 rounded-full" />
                <h3 className="text-xl font-bold text-gray-700">รายการบันทึกด่วน</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {activeItem.children.map((child) => {
                  const ChildIcon = child.icon || TbBox;
                  return (
                    <Link
                      key={child.path}
                      to={child.path}
                      className="flex items-start gap-6 p-8 bg-orange-50/20 rounded-[2.5rem] border border-orange-100/50 hover:bg-orange-50 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-900/5 transition-all duration-300 group"
                    >
                      <div className="p-4 bg-white rounded-2xl shadow-sm border border-orange-100 group-hover:scale-110 transition-transform">
                        <ChildIcon className="w-6 h-6 text-orange-600" />
                      </div>
                      <div className="flex flex-col">
                        <h4 className="text-lg font-black text-gray-800 mb-2 group-hover:text-orange-700 transition-colors">{child.label}</h4>
                        <p className="text-sm font-bold text-gray-400 leading-relaxed">
                          บันทึกข้อมูลและจัดการรายการ {child.label} เข้าสู่ระบบพรีเมียม
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <Outlet />
        )}
      </div>

      {/* Global Action Speed Dial — ปุ่มลอยที่ปรากฏในทุกหน้าของระบบ Premiums */}
      <ActionSpeedDial />
    </div>
  );
};

export default PremiumsLayout;
