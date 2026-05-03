import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbReceipt,
  TbHistory,
  TbShoppingCart,
  TbChevronDown,
  TbChevronRight,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

interface SubMenuItem {
  path?: string;
  label: string;
  children?: SubMenuItem[];
}

interface NavMenuItem {
  id: string;
  label: string;
  icon: IconType;
  children?: SubMenuItem[];
  path?: string;
}

const salesMenuItems: NavMenuItem[] = [
{
  id: 'booking',
  label: 'บันทึกการขาย',
  icon: TbReceipt,
  children: [
    { path: '/sales/booking', label: 'บันทึกการจอง' },
    { path: '/sales/order', label: 'บันทึกการขายสด' },
    { path: '/sales/finance', label: 'บันทึกการขายไฟแนนซ์' },

    {
      label: 'บันทึกการขายผ่อน(เช่าซื้อ)',
      children: [
        { path: '/sales/installment/credit-request', label: 'บันทึกใบคำขอสินเชื่อ' },
        { path: '/sales/installment/credit-approval', label: 'บันทึกอนุมัติพิจารณาสินเชื่อ' },
        { path: '/sales/installment/contract', label: 'บันทึกการขายผ่อน(เช่าซื้อ)' },
      ],
    },

    { path: '/sales/agents', label: 'บันทึกการขายส่งเอเย่นต์' },
    { path: '/sales/edit-installment', label: 'บันทึกแก้ไขสัญญาเช่าซื้อ' },

    //ยังไม่ทำ
    {
      label: 'ย้ายข้อมูลลออกจากระบบงาน',
      children: [
        { path: '#', label: 'บันทึกย้ายข้อมูล' },    
      ],
    },
    {
      label: 'บันทึกประวัติลูกค้า',
      children: [
        { path: '/parameters/setup-company/name-prefixes', label: 'Setup คำนำหน้าชื่อ' },
        { path: '/sales/customers/new', label: 'บันทึกประวัติลูกค้าใหม่' },
        { path: '#', label: 'แก้ไขประวัติลูกค้า' },
      ],
    },
    //ยังไม่ทำ
     { path: '/sales/mrr', label: 'บันทึกสรุปรายได้ประจำเดือนรายสัญญา' },
  ],
},

{
  id: 'query',
  label: 'สอบถามข้อมูล',
  icon: TbReceipt,
  children: [
    { path: '#', label: 'ประวัติลูกค้า' },
    { path: '#', label: 'ประวัติผู้ค้ำประกัน' },
    { path: '#', label: 'สอบถามกลุ่มลูกค้า' },
    { path: '#', label: 'สอบถามสัญญาที่ถูกยกเเลิก' },
    { path: '#', label: 'ข้อมูลที่ย้ายออกจากระบบแล้ว' },
    { path: '/sales/calculate', label: 'คำนวณค่างวดและราคาขาย' },

  ],
},

{
  id: 'document',
  label: 'พิมพ์รายงาน',
  icon: TbReceipt,
  children: [
    {
      label: 'รายงานการจอง',
      children: [
        { path: '#', label: 'รายงานการจองรถ' },
        { path: '#', label: 'รถจองไม่ระบุตัวถัง' },
        { path: '#', label: 'รถจองยังไม่ได้ขาย' },
        { path: '#', label: 'การขายรถจอง' },
      ],
    },
       {
      label: 'รายงานการขาย(ตรวจสอบ)',
      children: [
        { path: '#', label: 'ขายสด/เชื่อ' },
        { path: '#', label: 'ขายผ่อน/เช่าซื้อ' },
        { path: '#', label: 'ขายส่งไฟแนนซ์' },
        { path: '#', label: 'ขายส่งเอเย่นต์' },
        { path: '#', label: 'ผู้ค้ำประกันเช่าซื้อ' },
      ],
    },
       {
      label: 'รายงานการขาย(บัญชี)',
      children: [
        { path: '#', label: 'ขายสด/เชื่อ' },
        { path: '#', label: 'ขายผ่อน/เช่าซื้อ' },
        { path: '#', label: 'ขายส่งไฟแนนซ์' },
        { path: '#', label: 'ขายส่งเอเย่นต์' },
      ],
    },
    { path: '#', label: 'รายงานสถานะสัญญาเช่าซื้อ' },
    { path: '#', label: 'ข้อมูลที่ย้ายออกแล้ว' },
    { path: '#', label: 'รายงานประวัติลูกค้า' },
    { path: '#', label: 'รายงานเปลี่ยนรหัสลูกค้า' },
    { path: '#', label: 'รายงานการเบิกอุปกรณ์+ของแถม' },
    { path: '#', label: 'รายงานสรุปสัญญานำส่งธนาคาร' },
    { path: '#', label: 'รายงานสรุปรายได้ประจำเดือนรายสัญญา' },
    { path: '#', label: 'รายงานการอนุมัติสินเชื่อ' },
    
  ],
},

  {
    id: 'history',
    label: 'ประวัติการขาย',
    icon: TbHistory,
    path: '/sales/history',
  },
];

const SalesLayout = () => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSubMenuActive = (menu: SubMenuItem): boolean => {
    if (menu.path && menu.path !== '#') return location.pathname === menu.path;
    return menu.children?.some(isSubMenuActive) ?? false;
  };

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path) return location.pathname === item.path;
    return item.children?.some(isSubMenuActive) ?? false;
  };

  const renderDropdownItems = (items: SubMenuItem[], level = 0): ReactNode => {
    return items.map((child, index) => {
      const hasNestedChildren = !!child.children?.length;
      const isActive = isSubMenuActive(child);
      const key = child.path
        ? `${child.path}-${level}-${index}`
        : `${child.label}-${level}-${index}`;

      if (hasNestedChildren) {
        return (
          <div key={key} className="relative group/item">
            <div
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-150 cursor-default ${
                level > 0 ? 'px-7' : 'px-4'
              } ${
                isActive
                  ? 'bg-accent-50 text-accent-700 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-accent-400' : 'bg-gray-300'}`} />
                {child.label}
              </span>
              <TbChevronRight className="w-3.5 h-3.5 text-gray-400" />
            </div>

            <div className="absolute left-full top-0 z-[200] hidden group-hover/item:block pl-1">
              <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-max">
                {renderDropdownItems(child.children!, level + 1)}
              </div>
            </div>
          </div>
        );
      }

      if (!child.path || child.path === '#') {
        return (
          <span
            key={key}
            className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-150 whitespace-nowrap pr-8 ${
      level > 0 ? 'px-7' : 'px-4'
            } text-gray-600 hover:bg-gray-50 hover:text-gray-900`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-accent-400' : 'bg-gray-300'}`} />
            {child.label}
          </span>
        );
      }

      return (
        <Link
          key={key}
          to={child.path}
          onClick={() => setHoveredMenu(null)}
          className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-150 ${
            level > 0 ? 'px-7' : 'px-4'
          } ${
            isActive
              ? 'bg-accent-50 text-accent-700 font-semibold'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-accent-400' : 'bg-gray-300'}`} />
          {child.label}
        </Link>
      );
    });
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
      {/* Sales Top Navigation Bar */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center">
          {/* Brand */}
          <div className="flex items-center gap-2 px-5 py-3 border-r border-gray-100 bg-gradient-to-r from-accent-50 to-accent-50 rounded-l-2xl">
            <TbShoppingCart className="w-5 h-5 text-accent-500" />
            <h3 className="font-bold text-gray-800 text-sm whitespace-nowrap">การขาย</h3>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {salesMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <li
                  key={item.id}
                  onMouseEnter={() => hasChildren ? handleMenuEnter(item.id) : undefined}
                  onMouseLeave={hasChildren ? handleMenuLeave : undefined}
                  className="relative"
                >
                  {hasChildren ? (
                    <div
                      className={`flex items-center gap-1.5 px-3 py-3 cursor-pointer transition-all duration-200 text-sm font-medium whitespace-nowrap group
                        ${active
                          ? 'text-accent-700'
                          : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-accent-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      <TbChevronDown className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? 'rotate-180 text-accent-500' : 'text-gray-300'}`} />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-accent-400 rounded-full" />
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative
                        ${active
                          ? 'text-accent-700'
                          : 'text-gray-500 hover:text-gray-900'
                        }`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-accent-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-accent-400 rounded-full" />
                      )}
                    </Link>
                  )}

                  {/* Dropdown */}
                  {hasChildren && hoveredMenu === item.id && (
                    <div
                      ref={dropdownRef}
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                      className="absolute top-full left-0 z-50 pt-1"
                    >
                      <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-max overflow-visible">
                        <div className="px-4 py-2 border-b border-gray-50">
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</p>
                        </div>
                        <div className="py-1">
                          {renderDropdownItems(item.children!)}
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
    </div>
  );
};

export default SalesLayout;