import type { IconType } from 'react-icons';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
}

interface PageHeaderProps {
  icon: IconType;
  title: string;
  breadcrumbs: BreadcrumbItem[];
}

const PageHeader = ({ icon: Icon, title, breadcrumbs }: PageHeaderProps) => (
  <div className="flex items-center gap-3">
    <Icon className="w-6 h-6 text-primary-500" />
    <div>
      <h2 className="text-xl font-bold text-gray-800">{title}</h2>
      <nav className="flex text-xs text-gray-400 gap-2 mt-1">
        {breadcrumbs.map((item, idx) => (
          <span key={idx}>
            {idx > 0 && <span className="mr-2">/</span>}
            <span className={item.active ? 'text-primary-500 font-semibold' : ''}>
              {item.label}
            </span>
          </span>
        ))}
      </nav>
    </div>
  </div>
);

export default PageHeader;
