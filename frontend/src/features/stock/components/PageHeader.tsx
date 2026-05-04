import { TbArrowLeft } from 'react-icons/tb';
import type { IconType } from 'react-icons';

interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

interface PageHeaderProps {
  icon: IconType;
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  extra?: React.ReactNode;
  onBack?: () => void;
}

const PageHeader = ({ icon: Icon, title, breadcrumbs, extra, onBack }: PageHeaderProps) => (
  <div className="flex items-center justify-between w-full">
    <div className="flex items-center gap-4">
      {onBack && (
        <button 
          onClick={onBack} 
          className="w-11 h-11 flex items-center justify-center border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shadow-sm shrink-0 mr-1"
        >
          <TbArrowLeft size={20} />
        </button>
      )}
      <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center shadow-sm border border-orange-100 shrink-0">
        <Icon className="w-6 h-6 text-orange-500" />
      </div>
      <div>
        <h2 className="text-2xl font-bold text-gray-950 tracking-tight leading-tight">{title}</h2>
        <nav className="flex items-center text-[13px] text-gray-400 gap-1.5 mt-0.5">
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
    {extra && <div className="flex items-center gap-3">{extra}</div>}
  </div>
);

export default PageHeader;
