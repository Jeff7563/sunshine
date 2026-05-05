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
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

interface SubMenuItem {
  path: string;
  label: string;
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
      { path: '/premiums/receive', label: 'รับสินค้าเข้า (GR)' },
      { path: '/premiums/sales', label: 'ขายสินค้า/ของแถมหน้าร้าน' },
      { path: '/premiums/withdrawal', label: 'เบิกสินค้า (Picking Slip)' },
      { path: '/premiums/return-vendor', label: 'ส่งคืนผู้จำหน่าย (Return Note)' },
      { path: '/premiums/return-exchange', label: 'รับคืน/เปลี่ยนสินค้า' },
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
    if (item.path) return location.pathname === item.path;
    return item.children?.some((child) => location.pathname.startsWith(child.path)) ?? false;
  };

  const handleMenuEnter = (id: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoveredMenu(id);
  };

  const handleMenuLeave = () => {
    timeoutRef.current = setTimeout(() => setHoveredMenu(null), 150);
  };

  const handleDropdownEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => setHoveredMenu(null), 150);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Premiums Top Navigation Bar */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center">
          {/* Brand */}
          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100">
            <div className="w-10 h-10 bg-orange-600 flex items-center justify-center rounded-xl shadow-sm">
              <TbBox className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h3 className="font-black text-gray-800 text-sm tracking-tight leading-none">จัดการของแถม</h3>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Premium System</span>
            </div>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {premiumMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <li
                  key={item.id}
                  ref={(el) => { menuRefs.current[item.id] = el; }}
                  onMouseEnter={() => hasChildren ? handleMenuEnter(item.id) : undefined}
                  onMouseLeave={hasChildren ? handleMenuLeave : undefined}
                  className="relative"
                >
                  {hasChildren ? (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 cursor-pointer transition-all duration-200 text-sm font-medium whitespace-nowrap group
                        ${active
                          ? 'text-orange-700'
                          : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-orange-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      <TbChevronDown className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? 'rotate-180 text-orange-500' : 'text-gray-300'}`} />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-400 rounded-full" />
                      )}
                    </Link>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative
                        ${active
                          ? 'text-orange-700'
                          : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-orange-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-400 rounded-full" />
                      )}
                    </Link>
                  )}

                  {/* Dropdown */}
                  {hasChildren && hoveredMenu === item.id && (
                    <div
                      ref={dropdownRef}
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                      className="absolute top-full left-0 z-[100] pt-1"
                    >
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 min-w-[200px] overflow-hidden">
                        <div className="px-4 py-2 border-b border-gray-50">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</p>
                        </div>
                        <div className="py-1">
                          {item.children!.map((child) => {
                            const isActive = location.pathname === child.path;
                            return (
                              <Link
                                key={child.path}
                                to={child.path}
                                onClick={() => setHoveredMenu(null)}
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all duration-150 whitespace-nowrap
                                  ${isActive
                                    ? 'bg-orange-50 text-orange-700 font-semibold'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                  }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-orange-400' : 'bg-gray-300'}`} />
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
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

      {/* Global Action Speed Dial — ปุ่มลอยที่ปรากฏในทุกหน้าของระบบ Premiums */}
      <ActionSpeedDial />
    </div>
  );
};

export default PremiumsLayout;
