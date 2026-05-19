/**
 * PageHeader — ERP-style page header with icon, title & breadcrumbs
 * McLaren: White / Orange accent / Black / Gray
 */

import type { IconType } from 'react-icons';
import { TbChevronRight } from 'react-icons/tb';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface PageHeaderProps {
  icon?: IconType;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  onBack?: () => void;
}

const PageHeader = ({ icon: Icon, title, subtitle, breadcrumbs }: PageHeaderProps) => (
  <div className="flex items-center gap-3">
    {/* Icon wrapper — ขนาดไม่ fixed, ใช้ responsive */}
    {Icon && (
      <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 shrink-0">
        <Icon className="w-5 h-5 text-orange-500" />
      </div>
    )}

    <div className="flex flex-col min-w-0">
      <h2 className="text-base font-semibold text-gray-900 leading-tight truncate">
        {title}
      </h2>
      {subtitle && (
        <p className="text-xs text-gray-400 mt-0.5 truncate">{subtitle}</p>
      )}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 mt-0.5">
          {breadcrumbs.map((item, idx) => (
            <span key={idx} className="flex items-center gap-1">
              {idx > 0 && <TbChevronRight size={12} className="text-gray-300 shrink-0" />}
              <span
                className={`text-[11px] font-medium
                  ${item.active ? 'text-orange-500' : 'text-gray-400'}
                  ${item.onClick ? 'cursor-pointer hover:text-orange-500 transition-colors' : ''}
                `}
                onClick={item.onClick}
              >
                {item.label}
              </span>
            </span>
          ))}
        </nav>
      )}
    </div>
  </div>
);

export default PageHeader;
