//// Page Header Component
//// ใช้สำหรับแสดงหัวข้อหลักของหน้า พร้อม icon, subtitle และ breadcrumb navigation
//// เพื่อบอกตำแหน่งหน้าปัจจุบันในระบบ

import type { IconType } from 'react-icons';
import { TbChevronRight } from 'react-icons/tb';
import { BodyText } from '../data-display/Typography';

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
  noIconBorder?: boolean;
}

const PageHeader = ({ icon: Icon, title, subtitle, breadcrumbs, noIconBorder }: PageHeaderProps) => (
  <div className={`flex items-center ${noIconBorder ? 'gap-5' : 'gap-3'}`}>
    {/* Icon wrapper */}
    {Icon && (
      <div className={noIconBorder ? 'shrink-0 text-primary-500' : 'p-2.5 bg-primary-50 rounded-lg border border-primary-100 shrink-0'}>
        <Icon className={noIconBorder ? 'w-8 h-8' : 'w-5 h-5 text-primary-500'} />
      </div>
    )}

    <div className="flex flex-col min-w-0">
      <BodyText as="h2" className="text-xl font-semibold text-gray-900 leading-tight truncate">
        {title}
      </BodyText>
      {subtitle && (
        <BodyText as="p" className="text-xs text-gray-400 mt-0.5 truncate font-normal">
          {subtitle}
        </BodyText>
      )}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="flex items-center gap-1 mt-0.5">
          {breadcrumbs.map((item, idx) => (
            <span key={idx} className="flex items-center gap-1">
              {idx > 0 && <TbChevronRight size={12} className="text-gray-300 shrink-0" />}
              <BodyText
                as="span"
                className={`text-[11px] font-medium
                  ${item.active ? 'text-primary-500' : 'text-gray-400'}
                  ${item.onClick ? 'cursor-pointer hover:text-primary-500 transition-colors font-medium' : 'font-normal'}
                `}
                onClick={item.onClick}
              >
                {item.label}
              </BodyText>
            </span>
          ))}
        </nav>
      )}
    </div>
  </div>
);

export default PageHeader;
