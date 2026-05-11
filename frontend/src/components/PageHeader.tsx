import type { IconType } from 'react-icons';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface PageHeaderProps {
  icon: IconType;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

const PageHeader = ({ icon: Icon, title, subtitle, breadcrumbs }: PageHeaderProps) => (
  <div className="flex items-center gap-3">
    <Icon className="w-6 h-6 text-orange-500" />
    <div>
      <h2 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      <nav className="flex text-[12px] text-gray-400 gap-2 mt-1">
        {breadcrumbs?.map((item, idx) => (
          <span key={idx} className="flex items-center">
            {idx > 0 && <span className="mx-2 text-gray-300">/</span>}
            <span 
              className={`
                ${item.active ? 'text-orange-500 font-bold' : 'font-semibold'} 
                ${item.onClick ? 'cursor-pointer hover:text-orange-600 transition-colors' : ''}
              `}
              onClick={item.onClick}
            >
              {item.label}
            </span>
          </span>
        ))}
      </nav>
    </div>
  </div>
);

export default PageHeader;
