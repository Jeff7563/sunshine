import React, { useState, useRef, useEffect, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";
import { SectionTitle, BodyText } from '../data-display/Typography';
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
  onAction?: (action: string) => void;
}

const SubNavbar: React.FC<SubNavbarProps> = ({ items, activeId: _activeId, title, onAction }) => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(items.length);
  const containerRef = useRef<HTMLUListElement>(null);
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

  const renderDropdownItems = (children: SubNavbarChild[], level = 0, openLeft = false): ReactNode => {
    return children.map((child, index) => {
      const hasNestedChildren = !!child.children?.length;
      const isActive = isSubMenuActive(child);
      const key = child.path ? `${child.path}-${level}-${index}` : `${child.label}-${level}-${index}`;

      const levelConfig = {
        group: level === 0 ? 'group/sub0' : level === 1 ? 'group/sub1' : 'group/sub2',
        hover: level === 0 ? 'group-hover/sub0:block' : level === 1 ? 'group-hover/sub1:block' : 'group-hover/sub2:block',
        dot: level === 0 ? 'group-hover/sub0:bg-primary-600' : level === 1 ? 'group-hover/sub1:bg-primary-600' : 'group-hover/sub2:bg-primary-600',
        chevron: level === 0 ? `group-hover/sub0:text-primary-600 ${openLeft ? 'group-hover/sub0:-translate-x-0.5' : 'group-hover/sub0:translate-x-0.5'}` : 
                 level === 1 ? `group-hover/sub1:text-primary-600 ${openLeft ? 'group-hover/sub1:-translate-x-0.5' : 'group-hover/sub1:translate-x-0.5'}` : 
                 `group-hover/sub2:text-primary-600 ${openLeft ? 'group-hover/sub2:-translate-x-0.5' : 'group-hover/sub2:translate-x-0.5'}`
      };

      if (hasNestedChildren) {
        return (
          <div key={key} className={`relative ${levelConfig.group}`}>
            <div
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-200 cursor-default rounded-lg mx-1 ${
                level > 0 ? 'px-6' : 'px-3'
              } ${isActive ? 'bg-primary-500/15 text-primary-500 font-semibold' : 'text-gray-700 hover:bg-primary-600/10 hover:text-primary-600'}`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-primary-500' : `bg-gray-300 ${levelConfig.dot}`}`} />
                <BodyText as="span" className={isActive ? 'font-semibold text-primary-500' : ''}>{child.label}</BodyText>
              </span>
              <TbChevronRight className={`w-3.5 h-3.5 text-gray-400 transition-transform ${openLeft ? 'rotate-180' : ''} ${levelConfig.chevron}`} />
            </div>

            <div className={`absolute ${openLeft ? 'right-full pr-1' : 'left-full pl-1'} top-0 z-[60] hidden ${levelConfig.hover}`}>
              <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-max">
                {renderDropdownItems(child.children!, level + 1, openLeft)}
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
              if (onAction) onAction(child.action!);
            }}
            className={`w-[calc(100%-8px)] mx-1 text-left flex items-center gap-2 py-2.5 text-sm transition-all duration-200 whitespace-nowrap pr-8 rounded-lg ${
              level > 0 ? 'px-6' : 'px-3'
            } ${isActive ? 'bg-primary-500/15 text-primary-500 font-semibold' : 'text-gray-600 hover:bg-primary-600/10 hover:text-primary-600 group/item'}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-primary-500' : 'bg-gray-300 group-hover/item:bg-primary-600'}`} />
            <BodyText as="span">{child.label}</BodyText>
          </button>
        );
      }

      if (!child.path || child.path === '#') {
        return (
          <span
            key={key}
            className={`flex items-center gap-2 py-2.5 mx-1 text-sm transition-all duration-200 whitespace-nowrap pr-8 rounded-lg ${
              level > 0 ? 'px-6' : 'px-3'
            } ${isActive ? 'bg-primary-500/15 text-primary-500 font-semibold' : 'text-gray-600 hover:bg-primary-600/10 hover:text-primary-600 group/item'}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-primary-500' : 'bg-gray-300 group-hover/item:bg-primary-600'}`} />
            <BodyText as="span">{child.label}</BodyText>
          </span>
        );
      }

      return (
        <Link
          key={key}
          to={child.path}
          onClick={() => setHoveredMenu(null)}
          className={`flex items-center gap-2 py-2.5 mx-1 text-sm transition-all duration-200 rounded-lg ${
            level > 0 ? 'px-6' : 'px-3'
          } ${
            isActive ? 'bg-primary-500/15 text-primary-500 font-semibold' : 'text-gray-600 hover:bg-primary-600/10 hover:text-primary-600'
          } group/link`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-primary-500' : 'bg-gray-300 group-hover/link:bg-primary-600'}`} />
          <BodyText as="span" className={isActive ? 'font-semibold text-primary-500' : ''}>{child.label}</BodyText>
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
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        // บังคับให้ขนาดอ้างอิงความกว้างเผื่อไว้ที่ 145px ต่อเมนู เพื่อความปลอดภัยไม่ให้เมนูล้น
        const estimatedItemWidth = 145; 
        const max = Math.floor(width / estimatedItemWidth);
        setVisibleCount(max >= items.length ? items.length : Math.max(1, max - 1));
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    return () => {
      observer.disconnect();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [items.length]);

  return (
    <nav className="relative z-[100] bg-white rounded-2xl shadow-sm border border-gray-100 mx-8 mt-6 mb-4">
      <div className="flex items-center">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
          <div className="w-1 h-5 bg-primary-600 rounded-full group-hover:h-6 transition-all shrink-0" />
          <div className="flex items-center gap-2 min-w-0">
            <SectionTitle as="h3" className="font-bold text-sm text-white truncate tracking-tight uppercase">
              {activeLabel}
            </SectionTitle>
          </div>
        </div>

        {/* Menu Items */}
        <ul ref={containerRef} className="flex items-center flex-1 px-4 min-w-0">
          {items.slice(0, visibleCount).map((item) => {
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
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default rounded-lg
                      ${active
                        ? 'text-primary-600'
                        : 'text-gray-500 hover:text-primary-600'
                      }`}
                  >
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${active ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-600/80'}`} />
                    <BodyText as="span" className="text-[13.5px] font-medium">{item.label}</BodyText>
                    <TbChevronDown className={`w-3.5 h-3.5 transition-transform ${hoveredMenu === item.id ? 'rotate-180 text-primary-600' : 'text-gray-300 group-hover:text-primary-600/60'}`} />
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-600 rounded-full" />
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.path!}
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all duration-200 text-sm font-medium whitespace-nowrap group relative rounded-lg
                      ${active
                        ? 'text-primary-600'
                        : 'text-gray-500 hover:text-primary-600'
                      }`}
                  >
                    <Icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${active ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-600/80'}`} />
                    <BodyText as="span" className="text-sm font-medium">{item.label}</BodyText>
                    {active && (
                      <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-600 rounded-full" />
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
                        <BodyText as="p" className="text-xs font-medium text-gray-400 uppercase tracking-wider">{item.label}</BodyText>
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

          {/* ปุ่ม "เพิ่มเติม ▾" สำหรับเมนูที่ล้นจอ */}
          {visibleCount < items.length && (
            <li
              onMouseEnter={() => handleMenuEnter('more-dropdown')}
              onMouseLeave={handleMenuLeave}
              className="relative z-50 ml-auto"
            >
              <div
                className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-default
                  ${items.slice(visibleCount).some(isMenuActive)
                    ? "text-primary-600"
                    : "text-gray-500 hover:text-gray-900"
                  }`}
              >
                <BodyText as="span" className="text-[13.5px] font-medium">เพิ่มเติม</BodyText>
                <TbChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    hoveredMenu === 'more-dropdown' ? "rotate-180 text-primary-600" : "text-gray-300"
                  }`}
                />
                {items.slice(visibleCount).some(isMenuActive) && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary-600 rounded-full" />
                )}
              </div>

              {hoveredMenu === 'more-dropdown' && (
                <div
                  ref={dropdownRef}
                  role="presentation"
                  onMouseEnter={handleDropdownEnter}
                  onMouseLeave={handleDropdownLeave}
                  onKeyDown={() => {}}
                  className="absolute top-full right-0 z-[100] pt-1"
                >
                  <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-max overflow-visible">
                    <div className="py-1">
                      {renderDropdownItems(
                        items.slice(visibleCount).map(m => ({
                          label: m.label,
                          path: m.path,
                          children: m.children
                        })),
                        0,
                        true // openLeft = true
                      )}
                    </div>
                  </div>
                </div>
              )}
            </li>
          )}
        </ul>
      </div>
    </nav>
  );
};

export default SubNavbar;
