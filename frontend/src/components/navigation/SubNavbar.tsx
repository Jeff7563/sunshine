import React, { useState, useRef, useEffect, ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";
import { SectionTitle, BodyText } from '../data-display/Typography';
import { TbChevronDown, TbChevronRight, TbGridDots, TbX } from "react-icons/tb";
import { Drawer } from 'vaul';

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

function isPathActive(path: string | undefined, pathname: string): boolean {
  if (!path || path === '#') return false;
  return pathname === path || pathname.startsWith(`${path}/`);
}

function isSubMenuPathActive(menu: SubNavbarChild, pathname: string): boolean {
  if (isPathActive(menu.path, pathname)) return true;
  return menu.children?.some((child) => isSubMenuPathActive(child, pathname)) ?? false;
}

interface MobileSubMenuProps {
  child: SubNavbarChild;
  level: number;
  setMobileSheetOpen: (open: boolean) => void;
  pathname: string;
}

const MobileSubMenu: React.FC<MobileSubMenuProps> = ({
  child,
  level,
  setMobileSheetOpen,
  pathname,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const nestedChildren = child.children;
  const childActive = isPathActive(child.path, pathname);
  const active = isSubMenuPathActive(child, pathname);

  if (!nestedChildren?.length) {
    return (
      <Link
        to={child.path || '#'}
        onClick={() => setMobileSheetOpen(false)}
        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${
          childActive ? 'bg-primary-50 text-primary-600 font-bold' : 'text-gray-600 font-medium active:bg-gray-50'
        }`}
        style={{ paddingLeft: `${12 + level * 8}px` }}
      >
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${childActive ? 'bg-primary-500' : 'bg-gray-300'}`} />
        <span>{child.label}</span>
      </Link>
    );
  }

  return (
    <div className="space-y-0.5">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition-all ${
          active ? 'text-primary-600 font-bold' : 'text-gray-600 font-medium active:bg-gray-50'
        }`}
        style={{ paddingLeft: `${12 + level * 8}px` }}
      >
        <span className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${active ? 'bg-primary-500' : 'bg-gray-300'}`} />
          <span>{child.label}</span>
        </span>
        <TbChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180 text-primary-600' : 'text-gray-400'}`} />
      </button>
      {isOpen && (
        <div className="space-y-0.5 border-l-2 border-gray-100 ml-3">
          {nestedChildren.map((subChild, idx) => (
            <MobileSubMenu
              key={subChild.path || subChild.label || `${level}-${idx}`}
              child={subChild}
              level={level + 1}
              setMobileSheetOpen={setMobileSheetOpen}
              pathname={pathname}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const SubNavbar: React.FC<SubNavbarProps> = ({ items, activeId: _activeId, title, onAction }) => {
  const location = useLocation();
  const [hoveredMenu, setHoveredMenu] = useState<string | null>(null);
  const [openSubMenus, setOpenSubMenus] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(items.length);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null);
  const containerRef = useRef<HTMLUListElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const isSubMenuActive = (menu: SubNavbarChild): boolean =>
    isSubMenuPathActive(menu, location.pathname);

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
        const isSubOpen = openSubMenus.includes(key);
        return (
          <div key={key} className={`relative ${levelConfig.group}`}>
            <div
              onClick={() => {
                setOpenSubMenus(prev => {
                  if (prev[level] === key) {
                    return prev.slice(0, level);
                  } else {
                    return [...prev.slice(0, level), key];
                  }
                });
              }}
              className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-all duration-200 cursor-pointer rounded-lg mx-1 ${
                level > 0 ? 'px-6' : 'px-3'
              } ${isActive || isSubOpen ? 'bg-primary-500/15 text-primary-500 font-semibold' : 'text-gray-700 hover:bg-primary-600/10 hover:text-primary-600'}`}
            >
              <span className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isActive || isSubOpen ? 'bg-primary-500' : `bg-gray-300 ${levelConfig.dot}`}`} />
                <BodyText as="span" className={isActive || isSubOpen ? 'font-semibold text-primary-500' : ''}>{child.label}</BodyText>
              </span>
              <TbChevronRight className={`w-3.5 h-3.5 transition-transform ${openLeft ? 'rotate-180' : ''} ${isActive || isSubOpen ? 'text-primary-500' : `text-gray-400 ${levelConfig.chevron}`}`} />
            </div>

            {isSubOpen && (
              <div className={`absolute ${openLeft ? 'right-full pr-1' : 'left-full pl-1'} top-0 z-[60]`}>
                <div className="bg-white rounded-xl shadow-xl border border-gray-100 py-1 w-max">
                  {renderDropdownItems(child.children!, level + 1, openLeft)}
                </div>
              </div>
            )}
          </div>
        );
      }

      if (child.action) {
        return (
          <button
            key={key}
            onClick={() => {
              setHoveredMenu(null);
              setOpenSubMenus([]);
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
          onClick={() => { setHoveredMenu(null); setOpenSubMenus([]); }}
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

  const handleMenuClick = (id: string) => {
    setHoveredMenu(prev => {
      if (prev !== id) setOpenSubMenus([]);
      return prev === id ? null : id;
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setHoveredMenu(null);
        setOpenSubMenus([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    };
  }, [items.length]);

  return (
    <nav ref={navRef} className="relative z-[50] bg-white rounded-none lg:rounded-2xl shadow-sm border-b lg:border border-gray-100 mx-0 lg:mx-8 mt-0 lg:mt-6 mb-0 lg:mb-4">
      {/* Mobile: brand + menu button */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-1 h-5 bg-primary-500 rounded-full shrink-0" />
          <span className="text-sm font-black uppercase tracking-tight text-gray-900">{activeLabel}</span>
        </div>
        <button
          onClick={() => setMobileSheetOpen(true)}
          className="flex items-center gap-2 bg-gray-950 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95"
        >
          <TbGridDots className="w-4 h-4" />
          เพิ่มเติม
        </button>
      </div>

      {/* Mobile sheet — vaul */}
      <Drawer.Root open={mobileSheetOpen} onOpenChange={setMobileSheetOpen} handleOnly modal={false}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-sheet bg-black/40 backdrop-blur-sm" />
          <Drawer.Content className="fixed bottom-0 inset-x-0 z-sheet-content bg-white rounded-t-3xl shadow-2xl outline-none flex flex-col" style={{ maxHeight: '80dvh' }}>
            <Drawer.Handle className="mx-auto mt-3 mb-2 h-1 w-12 rounded-full bg-gray-200 shrink-0" />

            {/* header */}
            <div className="flex items-center justify-between px-5 pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-primary-500 rounded-full" />
                <span className="text-sm font-black uppercase tracking-tight text-gray-900">{activeLabel}</span>
              </div>
              <button onClick={() => setMobileSheetOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500">
                <TbX className="w-4 h-4" />
              </button>
            </div>

            {/* items */}
            <div className="overflow-y-auto px-4 py-4 space-y-1" style={{ maxHeight: 'calc(80dvh - 90px)' }}>
              {items.map((item) => {
                const Icon = item.icon;
                const active = isMenuActive(item);
                const hasChildren = !!item.children?.length;
                const isOpen = mobileOpenGroup === item.id;

                if (!hasChildren) {
                  return (
                    <Link key={item.id} to={item.path!} onClick={() => setMobileSheetOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${active ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-700 active:bg-gray-100'}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20' : 'bg-white shadow-sm'}`}>
                        <Icon className={`w-4.5 h-4.5 ${active ? 'text-white' : 'text-primary-600'}`} />
                      </div>
                      <span className={`text-sm font-bold ${active ? 'text-white' : 'text-gray-800'}`}>{item.label}</span>
                    </Link>
                  );
                }

                return (
                  <div key={item.id}>
                    <button onClick={() => setMobileOpenGroup(isOpen ? null : item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${active ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-700 active:bg-gray-100'}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20' : 'bg-white shadow-sm'}`}>
                        <Icon className={`w-4.5 h-4.5 ${active ? 'text-white' : 'text-primary-600'}`} />
                      </div>
                      <span className={`text-sm font-bold flex-1 text-left ${active ? 'text-white' : 'text-gray-800'}`}>{item.label}</span>
                      <TbChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''} ${active ? 'text-white/70' : 'text-gray-400'}`} />
                    </button>
                    {isOpen && (
                      <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
                        {(item.children ?? []).map((child, idx) => (
                          <MobileSubMenu
                            key={child.path || child.label || idx}
                            child={child}
                            level={0}
                            setMobileSheetOpen={setMobileSheetOpen}
                            pathname={location.pathname}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Desktop: full navbar */}
      <div className="hidden lg:flex items-center">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-3 border-r border-gray-100 bg-gray-950 text-white rounded-l-2xl group transition-all w-48 shrink-0">
          <div className="w-1 h-5 bg-primary-600 rounded-full transition-all shrink-0" />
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
                className="relative z-50"
              >
                {hasChildren ? (
                  <div
                    onClick={() => handleMenuClick(item.id)}
                    className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-pointer rounded-lg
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
                    role="presentation"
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
            <li className="relative z-50 ml-auto">
              <div
                onClick={() => handleMenuClick('more-dropdown')}
                className={`flex items-center gap-1.5 px-3 py-3 transition-all text-[13.5px] font-semibold whitespace-nowrap group relative cursor-pointer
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
                  role="presentation"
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
      </div>{/* end desktop flex */}
    </nav>
  );
};

export default SubNavbar;
