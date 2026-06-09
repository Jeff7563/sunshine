import { useState, useRef, useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbReceipt,
  TbHistory,
  TbChevronDown,
  TbChevronRight,
  TbFileReport,
  TbArrowsShuffle,
  TbSettings,
} from 'react-icons/tb';
import type { IconType } from 'react-icons';

import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
import NamePrefixSetup from '@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup';

interface SubMenuItem {
  path?: string;
  action?: string;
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
    {
      label: 'ใบเสนอราคา',
      children: [
        { path: '/sales/quotation', label: 'ใบเสนอราคา' },
        {
          label: 'ประเมินราคารถ',
          children: [
            { path: '/sales/valuation-request', label: 'บันทึกขอประเมินราคารถ' },
            { path: '/sales/valuation-record', label: 'บันทึกประเมินราคารถ' },
          ],
        },
      ],
    },
    {
      label: 'การจอง',
      children: [
        { path: '/sales/booking', label: 'บันทึกการจอง' },
        { path: '/sales/deposit-receipt', label: 'บันทึกรับเงินมัดจำจากลูกหนี้' },
        { path: '/sales/booking-refund', label: 'คืนเงินมัดจำ' },
      ],
    },
    {
      label: 'ใบคำขอ',
      children: [
        {
          label: 'บันทึกใบคำขอสินเชื่อ',
          children: [
            { path: '/sales/installment/credit-request', label: 'บันทึกใบคำขอสินเชื่อ' },
            { path: '/sales/installment/credit-approval', label: 'บันทึกอนุมัติพิจารณาสินเชื่อ' },
          ],
        },
        { path: '/sales/installment/cash-request', label: 'บันทึกใบคำขอขายสด' },
        { path: '/sales/installment/finance-request', label: 'บันทึกใบคำขอขายไฟแนนซ์' },
      ],
    },
    {
      label: 'บันทึกการขาย',
      children: [
        { path: '/sales/order', label: 'บันทึกการขายสด' },
        { path: '/sales/finance', label: 'บันทึกการขายไฟแนนซ์' },
        {
          label: 'บันทึกการขายเช่าซื้อ',
          children: [
            { path: '/sales/installment/contract', label: 'บันทึกการขายเช่าซื้อ' },
            { path: '/sales/edit-installment', label: 'บันทึกแก้ไขสัญญาเช่าซื้อ' },
          ],
        },
        { path: '/sales/agents', label: 'บันทึกการขายส่งเอเย่นต์' },
      ],
    },
    {
      label: 'บันทึกประวัติลูกค้า',
      children: [
        { action: 'open_setup_prefixes', label: 'Setup คำนำหน้าชื่อ' },
        { action: 'open_new_customer', label: 'บันทึกประวัติลูกค้าใหม่' },
        { action: 'open_edit_customer', label: 'แก้ไขประวัติลูกค้า' }, 
      ],
    },
    { path: '/sales/mrr', label: 'บันทึกสรุปรายได้ประจำเดือนรายสัญญา' },
    {
      label: 'ย้ายข้อมูลออกจากระบบงาน',
      children: [
        { path: '/sales/sales-transfer/moved-system-data', label: 'บันทึกย้ายข้อมูล' },    
      ],
    },
  ],
},

{
  id: 'query',
  label: 'สอบถามข้อมูล',
  icon: TbReceipt,
  children: [
      { path: '/sales/installment/credit-inquiry', label: 'สอบถามใบคำขอ' },
      { path: '/sales/sales-inquiry/customer-history', label: 'ประวัติลูกค้า' },
      { path: '/sales/sales-inquiry/guarantor-history', label: 'ประวัติผู้ค้ำประกัน' },
      { path: '/sales/sales-inquiry/customer-group', label: 'สอบถามกลุ่มลูกค้า' },
      { path: '/sales/sales-inquiry/canceled-contract', label: 'สอบถามสัญญาที่ถูกยกเลิก' },
      { path: '/sales/sales-inquiry/moved-system-data', label: 'ข้อมูลที่ย้ายออกจากระบบแล้ว' },
    { path: '/sales/calculate', label: 'คำนวณค่างวดและราคาขาย' },
  ],
},

    { id: 'report', label: 'รายงาน', icon: TbFileReport, path: '/sales/report' },

    { id: 'activity', label: 'รายการความเคลื่อนไหว', icon: TbArrowsShuffle, path: '/sales/transaction' },

  {
    id: 'history',
    label: 'ประวัติการขายทั้งหมด',
    icon: TbHistory,
    path: '/sales/all-history',
  },

   {
  id: 'tools',
  label: 'เครื่องมืออื่น ๆ',
  icon: TbSettings,
  children: [
    { path: '/sales/tools/dawnpay', label: 'สร้าง Dawnpay กรณียกเลิกใบเสร็จ' },
    { path: '/sales/tools/wholesale-cost-adjustment', label: 'แก้ไขต้นทุนขายส่ง' },
    { path: '/sales/tools/efrate', label: 'ปรับปรุง EFRATE' },
  ],
},
];

const SalesLayout = () => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [modalState, setModalState] = useState<'prefixes' | 'new_customer' | 'edit_customer' | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nestedLeaveTimeoutsRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const submenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isSubMenuActive = (menu: SubMenuItem): boolean => {
    if (menu.path && menu.path !== '#') return location.pathname === menu.path;
    return menu.children?.some(isSubMenuActive) ?? false;
  };

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path) return location.pathname === item.path;
    return item.children?.some(isSubMenuActive) ?? false;
  };

  const [openNestedDropdown, setOpenNestedDropdown] = useState<string | null>(null);

  const renderDropdownItems = (items: SubMenuItem[], level = 0): ReactNode => {
    return items.map((child, index) => {
      const hasNestedChildren = !!child.children?.length;
      const isActive = isSubMenuActive(child);
      const key = child.path
        ? `${child.path}-${level}-${index}`
        : `${child.label}-${level}-${index}`;

      if (hasNestedChildren) {
        const isOpen = openNestedDropdown === key;

        return (
          <div
            key={key}
            className="relative group/nested"
            onMouseEnter={(e: any) => {
              Object.values(nestedLeaveTimeoutsRef.current).forEach(timeout => clearTimeout(timeout));
              nestedLeaveTimeoutsRef.current = {};
              setOpenNestedDropdown(key);
            }}
            onMouseLeave={(e: any) => {
              // Only close if completely leaving this container AND its submenu
              const submenuEl = submenuRefs.current[key];
              const parentEl = e.currentTarget as HTMLElement;
              const related = e.relatedTarget as HTMLElement | null;
              
              // If moving to submenu or staying in parent, don't close
              if (related && (parentEl.contains(related) || (submenuEl && submenuEl.contains(related)))) return;
              
              if (nestedLeaveTimeoutsRef.current[key]) clearTimeout(nestedLeaveTimeoutsRef.current[key]);
              nestedLeaveTimeoutsRef.current[key] = setTimeout(() => {
                setOpenNestedDropdown((current) => (current === key ? null : current));
              }, 100);
            }}
          >
            <div
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-150 cursor-pointer ${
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

            <div
              ref={(el) => {
                if (el) submenuRefs.current[key] = el;
              }}
              className={`absolute left-full top-0 z-[200] ${isOpen ? 'block' : 'hidden'} pl-1 pointer-events-none ${!isOpen ? '' : 'pointer-events-auto'}`}
              onMouseEnter={(e: any) => {
                Object.values(nestedLeaveTimeoutsRef.current).forEach(timeout => clearTimeout(timeout));
                nestedLeaveTimeoutsRef.current = {};
                setOpenNestedDropdown(key);
              }}
              onMouseLeave={(e: any) => {
                const related = e.relatedTarget as HTMLElement | null;
                const parentEl = (e.currentTarget as HTMLElement).parentElement;
                
                if (!related) return; // If no related target, don't close
                if (parentEl && parentEl.contains(related)) return; // If moving back to parent, don't close
                
                if (nestedLeaveTimeoutsRef.current[key]) clearTimeout(nestedLeaveTimeoutsRef.current[key]);
                nestedLeaveTimeoutsRef.current[key] = setTimeout(() => {
                  setOpenNestedDropdown((current) => (current === key ? null : current));
                }, 100);
              }}
            >
              <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-max">
                {renderDropdownItems(child.children!, level + 1)}
              </div>
            </div>
          </div>
        );
      }

      if (child.action) {
        return (
          <button
            key={key}
            onClick={() => {
              setHoveredMenu(null);
              if (child.action === 'open_setup_prefixes') setModalState('prefixes');
              if (child.action === 'open_new_customer') setModalState('new_customer');
              if (child.action === 'open_edit_customer') setModalState('edit_customer');
            }}
            className={`w-full text-left flex items-center gap-2 py-2.5 text-sm transition-all duration-150 whitespace-nowrap pr-8 ${
              level > 0 ? 'px-7' : 'px-4'
            } text-gray-600 hover:bg-gray-50 hover:text-gray-900`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-accent-400' : 'bg-gray-300'}`} />
            {child.label}
          </button>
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
    <div className="space-y-6 relative">
      {/* Sales Top Navigation Bar */}
      <nav className="relative z-[100] bg-white rounded-2xl shadow-sm border border-gray-100 mx-8 mt-6 mb-4">
        <div className="flex items-center">
          {/* Brand */}

          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
            <div className="w-1 h-5 bg-orange-500 rounded-full group-hover:h-6 transition-all shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-bold text-sm truncate tracking-tight uppercase">
                {salesMenuItems.find(isMenuActive)?.label || 'ระบบงานขาย'}
              </h3>
            </div>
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
                  className="relative z-50"
                >
                  {hasChildren ? (
                    <div
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all  text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default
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
                      role="presentation"
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                      onKeyDown={() => {}}
                      className="absolute top-full left-0 z-[100] pt-1"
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
      <div className="relative z-0 min-w-0">
        <Outlet />
      </div>

      {/* --- Popups / Modals --- */}
      {modalState === 'prefixes' && createPortal(
        <ModalFrame
          title="Setup คำนำหน้าชื่อ"
          subtitle="จัดการข้อมูลคำนำหน้าชื่อลูกค้า"
          maxWidth="8xl"
          onClose={() => setModalState(null)}
        >
          <NamePrefixSetup />
        </ModalFrame>,
        document.body
      )}

      {(modalState === 'new_customer' || modalState === 'edit_customer') && createPortal(
        <ModalFrame
          title={modalState === 'new_customer' ? "บันทึกโปรไฟล์ลูกค้าใหม่" : "แก้ไขประวัติลูกค้า"}
          subtitle="กรอกข้อมูลลูกค้า เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับหน้าเดิม"
          maxWidth="8xl"
          onClose={() => setModalState(null)}
        >
          <CustomerProfilePage />
        </ModalFrame>,
        document.body
      )}
    </div>
  );
};

export default SalesLayout;