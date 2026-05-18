import { useState, useRef, useEffect, useMemo } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { TbCategory, TbChevronDown } from 'react-icons/tb';
import { useMenu } from '../../../hooks';

interface SubMenuItem {
  path: string;
  label: string;
}

interface NavMenuItem {
  id: string;
  label: string;
  icon?: typeof TbCategory;
  children?: SubMenuItem[];
  path?: string;
}

const TabNavigation = () => {
  const location = useLocation();
  const { menus } = useMenu();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const menuRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const parametersMenuItems = useMemo<NavMenuItem[]>(() => {
    const normalize = (path: string): string => {
      if (!path) return '/';
      return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
    };

    const makeLabelFromSegment = (segment: string): string => {
      const text = segment.replace(/[-_]+/g, ' ').trim();
      if (!text) return 'Parameters';
      return text
        .split(' ')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
    };

    const flattened = menus
      .flatMap((menu) => [menu, ...(menu.children || [])])
      .filter((menu) => typeof menu.path === 'string' && menu.path.startsWith('/parameters/'));

    const uniqueByPath = new Map<string, { path: string; label: string; order: number }>();
    for (const menu of flattened) {
      const path = normalize(menu.path || '');
      if (!path || path === '/parameters') continue;
      if (!uniqueByPath.has(path)) {
        uniqueByPath.set(path, {
          path,
          label: menu.name || path,
          order: Number(menu.order_num ?? 99999),
        });
      }
    }

    const grouped = new Map<string, Array<{ path: string; label: string; order: number }>>();
    for (const item of uniqueByPath.values()) {
      const parts = item.path.split('/').filter(Boolean);
      const groupKey = parts[1] || 'general';
      const list = grouped.get(groupKey) || [];
      list.push(item);
      grouped.set(groupKey, list);
    }

    return Array.from(grouped.entries())
      .map(([groupKey, items]) => {
        const children = items
          .sort((a, b) => a.order - b.order || a.path.localeCompare(b.path))
          .map((item) => ({ path: item.path, label: item.label }));

        const label = makeLabelFromSegment(groupKey);
        if (children.length === 1) {
          return {
            id: groupKey,
            label,
            icon: TbCategory,
            path: children[0].path,
          };
        }

        return {
          id: groupKey,
          label,
          icon: TbCategory,
          children,
        };
      })
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [menus]);

  const isMenuActive = (item: NavMenuItem) => {
    if (item.path) return location.pathname === item.path;
    return (
      item.children?.some((child) =>
        location.pathname.startsWith(child.path),
      ) ?? false
    );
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
      {/* Parameters Top Navigation Bar */}
      <nav className="bg-white rounded-2xl shadow-sm border border-gray-100 relative z-[40]">
        <div className="flex items-center">
          {/* Brand — McLaren Inspired Style */}
          <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
            <div className="w-1 h-5 bg-orange-500 rounded-full group-hover:h-6 transition-all shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-bold text-sm truncate tracking-tight uppercase">
                {parametersMenuItems.find(isMenuActive)?.label ||
                  "จัดการพารามิเตอร์"}
              </h3>
            </div>
          </div>

          {/* Menu Items */}
          <ul className="flex items-center flex-1 px-2">
            {parametersMenuItems.map((item) => {
              const Icon = item.icon;
              const active = isMenuActive(item);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    menuRefs.current[item.id] = el;
                  }}
                  onMouseEnter={() =>
                    hasChildren ? handleMenuEnter(item.id) : undefined
                  }
                  onMouseLeave={hasChildren ? handleMenuLeave : undefined}
                  className="relative"
                >
                  {hasChildren ? (
                    <div
                      className={`flex items-center gap-1.5 px-3 py-3 cursor-pointer transition-all text-[13.5px] font-semibold whitespace-nowrap group relative
                        ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`}
                        />
                      )}
                      <span>{item.label}</span>
                      <TbChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? "rotate-180 text-orange-500" : "text-gray-300"}`}
                      />
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
                      )}
                    </div>
                  ) : (
                    <Link
                      to={item.path!}
                      className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative
                        ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-[18px] h-[18px] flex-shrink-0 ${active ? 'text-orange-500' : 'text-gray-300 group-hover:text-gray-500'}`}
                        />
                      )}
                      <span>{item.label}</span>
                      {active && (
                        <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-500 rounded-full" />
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
                          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            {item.label}
                          </p>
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
                                  ${
                                    isActive
                                      ? "bg-orange-50 text-orange-700 font-semibold"
                                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                  }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-orange-400" : "bg-gray-300"}`}
                                />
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
      <div className="min-w-0 relative z-[30]">
        <Outlet />
      </div>
    </div>
  );
};

export default TabNavigation;
