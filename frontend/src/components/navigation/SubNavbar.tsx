//   เมนูนำทางย่อย (Sub Navigation Bar) สำหรับสลับหน้าในแต่ละ Module
//   ใช้ร่วมกับ react-router-dom เพื่อเปลี่ยน route ภายในระบบ

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { IconType } from "react-icons";

export interface SubNavbarItem {
  id: string;
  label: string;
  icon: IconType;
  path: string;
}

interface SubNavbarProps {
  items: SubNavbarItem[];
  activeId?: string;
  title?: string;
}

const SubNavbar: React.FC<SubNavbarProps> = ({ items, activeId, title }) => {
  const location = useLocation();

  return (
    <nav className="relative z-50 w-full px-8 mt-6 mb-4">
      <div className="flex items-stretch bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        {/* Left Section: Dark module title block (seamlessly connected) */}
        <div className="flex items-center gap-3 px-6 bg-gray-950 text-white shrink-0 border-r border-gray-900 select-none">
          <div className="w-1 h-4 bg-orange-500 rounded-full shrink-0" />
          <h3 className="font-bold text-xs tracking-wider uppercase truncate">
            {title || "ระบบจัดการสต็อก"}
          </h3>
        </div>

        {/* Right Section: Interactive tab list */}
        <ul className="flex items-center flex-1 px-2 overflow-x-auto scrollbar-none">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeId === item.id;

            return (
              <li key={item.id} className="relative shrink-0">
                <Link
                  to={item.path}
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
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};

export default SubNavbar;
