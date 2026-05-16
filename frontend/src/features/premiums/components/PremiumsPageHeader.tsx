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
  children?: React.ReactNode;
}

export const PremiumsPageHeader = ({ icon: Icon, title, breadcrumbs, onBack, children }: PageHeaderProps) => (
  <div className="flex items-center justify-between gap-4">
    <div className="flex items-center gap-4">
      {onBack && (
        <button 
          onClick={onBack} 
          className="w-10 h-10 flex items-center justify-center border border-slate-200 rounded-xl hover:bg-slate-50 text-slate-600 transition-all shadow-sm shrink-0 mr-1"
        >
          <TbArrowLeft size={18} />
        </button>
      )}
      <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl shadow-sm">
          <Icon size={24} />
      </div>
      <div>
        <h2 className="text-xl font-black text-slate-800 tracking-tight leading-none uppercase">{title}</h2>
        <nav className="flex text-[10px] text-slate-400 gap-2 mt-1.5 font-bold uppercase tracking-widest">
          {breadcrumbs?.map((item, idx) => (
            <span key={idx} className="flex items-center">
              {idx > 0 && <span className="mx-1.5 text-slate-200">/</span>}
              <span 
                className={`
                  ${item.active ? 'text-orange-500' : 'hover:text-slate-600 transition-colors cursor-default'} 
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
    {children && (
      <div className="flex items-center gap-3">
        {children}
      </div>
    )}
  </div>
);
