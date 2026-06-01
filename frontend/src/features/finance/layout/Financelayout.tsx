import { useState, useRef, useEffect, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbCash,
  TbFileInvoice,
  TbHistory,
  TbChevronDown,
  TbChevronRight,
  TbFileReport,
  TbArrowsShuffle,
  TbSettings,
  TbReceiptRefund,
  TbCreditCard,
  TbReportMoney,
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

const financeMenuItems: NavMenuItem[] = [
  {
    id: 'payment',
    label: 'บันทึกการรับชำระ',
    icon: TbCash,
    children: [
      { path: '/finance/payment', label: 'บันทึกการรับชำระ' },
      { path: '/finance/payment/deposit', label: 'รับชำระเงินมัดจำ' },
      { path: '/finance/payment/installment', label: 'รับชำระค่างวด' },
      {
        label: 'บันทึกคืนเงิน',
        children: [
          { path: '/finance/payment/refund-deposit', label: 'คืนเงินมัดจำ' },
          { path: '/finance/payment/refund-overpay', label: 'คืนเงินเกิน' },
        ],
      },
    ],
  },
  {
    id: 'receipt',
    label: 'ใบเสร็จ / ใบกำกับ',
    icon: TbFileInvoice,
    children: [
      { path: '/finance/receipt', label: 'ออกใบเสร็จรับเงิน' },
      { path: '/finance/receipt/tax-invoice', label: 'ออกใบกำกับภาษี' },
      { path: '/finance/receipt/cancel', label: 'ยกเลิกใบเสร็จ' },
    ],
  },
  {
    id: 'report',
    label: 'รายงาน',
    icon: TbFileReport,
    path: '/finance/report',
  },
  {
    id: 'activity',
    label: 'รายการความเคลื่อนไหว',
    icon: TbArrowsShuffle,
    path: '#',
  },
  {
    id: 'history',
    label: 'ประวัติการชำระ',
    icon: TbHistory,
    path: '/finance/history',
  },
  {
    id: 'tools',
    label: 'เครื่องมืออื่น ๆ',
    icon: TbSettings,
    children: [
      { path: '#', label: 'ปรับปรุงยอดค้างชำระ' },
      { path: '#', label: 'ตรวจสอบใบเสร็จซ้ำ' },
    ],
  },
];

const FinanceLayout = () => {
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
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-gray-300'}`} />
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
            } text-gray-400 cursor-not-allowed`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-gray-200" />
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
              ? 'bg-emerald-50 text-emerald-700 font-semibold'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-gray-300'}`} />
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
      {/* Finance Top Navigation Bar */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 mx-8 mt-6 mb-4">
        <div className="flex items-center">
          {/* Brand */}
          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-emerald-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
            <div className="w-1 h-5 bg-emerald-400 rounded-full group-hover:h-6 transition-all shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-bold text-sm truncate tracking-tight uppercase">
                {financeMenuItems.find(isMenuActive)?.label || 'ระบบงานการเงิน'}
              </h3>
            </div>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {financeMenuItems.map((item) => {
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
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-pointer
                        ${active ? 'text-emerald-700' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-emerald-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      <TbChevronDown className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? 'rotate-180 text-emerald-500' : 'text-gray-300'}`} />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400 rounded-full" />
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative
                        ${active ? 'text-emerald-700' : 'text-gray-500 hover:text-gray-900'}`}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-emerald-500' : 'text-gray-400 group-hover:text-gray-600'}`} />
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-emerald-400 rounded-full" />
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

export default FinanceLayout;