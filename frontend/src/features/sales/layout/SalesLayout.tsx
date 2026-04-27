import { useState, useRef, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  TbReceipt,
  TbHistory,
  TbShoppingCart,
  TbChevronDown,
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

const salesMenuItems: NavMenuItem[] = [
  {
    id: 'booking',
    label: 'บันทึกการขาย',
    icon: TbReceipt,
    children: [
      { path: '/sales/booking', label: 'บันทึกการจอง' },
      { path: '/sales/order', label: 'บันทึกการขายสด' },
      { path: '/sales/finance', label: 'บันทึกการขายไฟแนนซ์' },
      { path: '#', label: 'บันทึกการขายผ่อน(เช่าซื้อ)' },
      { path: '/sales/agents', label: 'บันทึกการขายส่งเอเย่นต์' },
      { path: '#', label: 'บันทึกแก้ไขสัญญาเช่าซื้อ' },      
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
                                className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-all duration-150
                                  ${isActive
                                    ? 'bg-accent-50 text-accent-700 font-semibold'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                  }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-accent-400' : 'bg-gray-300'}`} />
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
    </div>
  );
};

export default SalesLayout;