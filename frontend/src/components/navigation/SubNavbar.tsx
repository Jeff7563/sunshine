import React, { useState, useRef, useEffect, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";
import { TbChevronDown, TbChevronRight } from "react-icons/tb";

export interface SubNavbarChild {
  label: string;
  path?: string;
  action?: string;
  children?: SubNavbarChild[];
}

export interface SubNavbarItem {
  id: string;
  label: string;
  icon: IconType;
  path?: string;
  children?: SubNavbarChild[];
}

interface SubNavbarProps {
  items: SubNavbarItem[];
  activeId?: string;
  title?: string;
}

const SubNavbar: React.FC<SubNavbarProps> = ({ items, activeId, title }) => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isSubMenuActive = (menu: SubNavbarChild): boolean => {
    if (menu.path && menu.path !== '#') return location.pathname === menu.path;
    return menu.children?.some(isSubMenuActive) ?? false;
  };

  const isMenuActive = (item: SubNavbarItem) => {
    if (item.path) return location.pathname === item.path;
    return item.children?.some(isSubMenuActive) ?? false;
  };

  const activeLabel = items.find(isMenuActive)?.label || title || "ระบบจัดการ";

  const renderDropdownItems = (children: SubNavbarChild[], level = 0): ReactNode => {
    return children.map((child, index) => {
      const hasNestedChildren = !!child.children?.length;
      const isActive = isSubMenuActive(child);
      const key = child.path ? `${child.path}-${level}-${index}` : `${child.label}-${level}-${index}`;

      const levelConfig = {
        group: level === 0 ? 'group/sub0' : level === 1 ? 'group/sub1' : 'group/sub2',
        hover: level === 0 ? 'group-hover/sub0:block' : level === 1 ? 'group-hover/sub1:block' : 'group-hover/sub2:block',
        dot: level === 0 ? 'group-hover/sub0:bg-orange-400' : level === 1 ? 'group-hover/sub1:bg-orange-400' : 'group-hover/sub2:bg-orange-400',
        chevron: level === 0 ? 'group-hover/sub0:text-orange-500 group-hover/sub0:translate-x-0.5' : 
                 level === 1 ? 'group-hover/sub1:text-orange-500 group-hover/sub1:translate-x-0.5' : 
                 'group-hover/sub2:text-orange-500 group-hover/sub2:translate-x-0.5'
      };

      if (hasNestedChildren) {
        return (
          <div key={key} className={`relative ${levelConfig.group}`}>
            <div
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-200 cursor-default ${
                level > 0 ? 'px-7' : 'px-4'
              } ${isActive ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-gray-700 hover:bg-orange-50 hover:text-orange-700'}`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-orange-400' : `bg-gray-300 ${levelConfig.dot}`}`} />
                {child.label}
              </span>
              <TbChevronRight className={`w-3.5 h-3.5 text-gray-400 transition-transform ${levelConfig.chevron}`} />
            </div>

            <div className={`absolute left-full top-0 z-[60] hidden ${levelConfig.hover} pl-1`}>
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
            className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-200 whitespace-nowrap pr-8 ${
              level > 0 ? 'px-7' : 'px-4'
            } text-gray-600 hover:bg-orange-50 hover:text-orange-700 group/item`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-orange-400' : 'bg-gray-300 group-hover/item:bg-orange-400'}`} />
            {child.label}
          </span>
        );
      }

      return (
        <Link
          key={key}
          to={child.path}
          onClick={() => setHoveredMenu(null)}
          className={`flex items-center gap-2 py-2.5 text-sm transition-all duration-200 ${
            level > 0 ? 'px-7' : 'px-4'
          } ${
            isActive ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-gray-600 hover:bg-orange-50 hover:text-orange-700'
          } group/link`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-orange-400' : 'bg-gray-300 group-hover/link:bg-orange-400'}`} />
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
    <nav className="relative z-[100] bg-white rounded-2xl shadow-sm border border-gray-100 mx-8 mt-6 mb-4">
      <div className="flex items-center">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
          <div className="w-1 h-5 bg-orange-500 rounded-full group-hover:h-6 transition-all shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-bold text-sm truncate tracking-tight uppercase">
              {activeLabel}
            </h3>
          </div>
        </div>

        {/* Menu Items */}
        <ul className="flex items-center flex-1 px-2">
          {items.map((item) => {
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
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default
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
                  </div>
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
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-orange-400 rounded-full" />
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
  );
};

export default SubNavbar;
