//   เมนูนำทางย่อย (Sub Navigation Bar) สำหรับสลับหน้าในแต่ละ Module
//   ใช้ร่วมกับ react-router-dom เพื่อเปลี่ยน route ภายในระบบ

import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";
import { TbChevronDown } from "react-icons/tb";

export interface SubNavbarItem {
  id: string;
  label: string;
  icon: IconType;
  path?: string;
  children?: { label: string; path: string }[];
}

interface SubNavbarProps {
  items: SubNavbarItem[];
  activeId?: string;
  title?: string;
}

const SubNavbar: React.FC<SubNavbarProps> = ({ items, activeId, title }) => {
  const location = useLocation();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const toggleDropdown = (id: string) => {
    setOpenDropdown(openDropdown === id ? null : id);
  };

  return (
    <nav className="relative z-50 w-full px-8 mt-6 mb-4">
      <div className="flex items-stretch bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        {/* Left Section: Dark module title block */}
        <div className="flex items-center gap-3 px-6 bg-gray-950 text-white shrink-0 border-r border-gray-900 select-none">
          <div className="w-1 h-4 bg-orange-500 rounded-full shrink-0" />
          <h3 className="font-bold text-xs tracking-wider uppercase truncate">
            {title || "ระบบจัดการ"}
          </h3>
        </div>

        {/* Right Section: Interactive tab list */}
        <ul className="flex items-center flex-1 px-2 overflow-x-auto scrollbar-none">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;
            const hasChildren = item.children && item.children.length > 0;

            return (
              <li key={item.id} className="relative shrink-0">
                {hasChildren ? (
                  <div className="relative">
                    <button
                      onClick={() => toggleDropdown(item.id)}
                      className={`
                        flex items-center gap-1.5 px-4 py-3.5
                        transition-colors duration-150 text-[13px] font-semibold whitespace-nowrap
                        group relative outline-none select-none
                        ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}
                      `}
                    >
                      <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${active ? "text-orange-500" : "text-gray-300"}`} />
                      <span>{item.label}</span>
                      <TbChevronDown className={`w-4 h-4 transition-transform ${openDropdown === item.id ? 'rotate-180' : ''}`} />
                    </button>
                    {openDropdown === item.id && (
                      <div className="absolute left-0 mt-1 w-40 bg-white border border-gray-100 rounded-lg shadow-lg py-1 z-50">
                        {item.children!.map((child) => (
                          <Link
                            key={child.path}
                            to={child.path}
                            className="block px-4 py-2 text-[13px] text-gray-700 hover:bg-orange-50 hover:text-orange-600"
                            onClick={() => setOpenDropdown(null)}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={item.path!}
                    onClick={() => {
                      if (location.pathname === item.path) {
                        window.dispatchEvent(
                          new CustomEvent("pathname-click", {
                            detail: { path: item.path },
                          }),
                        );
                      }
                    }}
                    className={`
                      flex items-center gap-1.5 px-4 py-3.5
                      transition-colors duration-150 text-[13px] font-semibold whitespace-nowrap
                      group relative outline-none select-none
                      ${active ? "text-orange-600" : "text-gray-400 hover:text-gray-900"}
                    `}
                  >
                    <Icon
                      className={`
                        w-[18px] h-[18px] flex-shrink-0 transition-colors duration-150
                        ${active ? "text-orange-500" : "text-gray-300 group-hover:text-gray-500"}
                      `}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-orange-500 rounded-full" />
                    )}
                  </Link>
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
