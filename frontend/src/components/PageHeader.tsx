import type { IconType } from 'react-icons';
import { TbArrowLeft } from 'react-icons/tb';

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
  onBack?: () => void;
}

const PageHeader = ({ icon: Icon, title, breadcrumbs, onBack }: PageHeaderProps) => (
  <div className="flex items-center gap-5">
    {onBack && (
      <button 
        onClick={onBack} 
        className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shadow-sm shrink-0 mr-1"
      >
        <TbArrowLeft size={18} />
      </button>
    )}
    <div className="p-3.5 bg-orange-50 rounded-2xl border border-orange-100 shadow-inner shrink-0">
      <Icon className="w-6 h-6 text-orange-500" />
    </div>
    <div className="flex flex-col gap-1.5">
      <h2 className="text-xl font-semibold text-gray-900 tracking-tight leading-none">{title}</h2>
      <nav className="flex text-[12px] text-gray-400 gap-2 mt-1.5">
        {breadcrumbs?.map((item, idx) => (
          <span key={idx} className="flex items-center">
            {idx > 0 && <span className="mx-1 text-gray-300">/</span>}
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
