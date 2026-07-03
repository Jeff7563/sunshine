import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { FaXmark } from 'react-icons/fa6';
import { SectionTitle } from '../data-display/Typography';

interface DetailModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: ReactNode;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClass?: string;
  /** Tighter overlay padding for near-full-width modals */
  compactOverlay?: boolean;
}

export const DetailModalShell = ({
  isOpen,
  onClose,
  title,
  icon,
  subtitle,
  children,
  footer,
  widthClass = 'max-w-[860px]',
  compactOverlay = false,
}: DetailModalShellProps) => {
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className={`fixed inset-0 z-[99999] flex items-center justify-center ${compactOverlay ? 'p-2 sm:p-3' : 'p-4'}`}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <section
        className={`relative z-10 w-full ${widthClass} max-w-[95vw] bg-white rounded-2xl shadow-xl border border-slate-200 flex flex-col ${compactOverlay ? 'max-h-[94vh]' : 'max-h-[90vh]'} animate-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="shrink-0 px-6 py-4 bg-white border-b border-slate-200 rounded-t-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-primary-50 rounded-xl border border-primary-100/60 text-primary-600 shrink-0">
              {icon}
            </div>
            <div className="min-w-0">
              <SectionTitle as="h3" className="text-lg font-bold text-slate-800 tracking-tight truncate">
                {title}
              </SectionTitle>
              {subtitle && <p className="text-[13px] text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors shrink-0"
            aria-label="ปิด"
          >
            <FaXmark size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-white to-slate-50/40">
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 px-6 py-4 bg-slate-50 border-t border-slate-200 rounded-b-2xl flex items-center justify-between gap-3">
            {footer}
          </footer>
        )}
      </section>
    </div>,
    document.body,
  );
};

export const DetailSectionTitle = ({ children }: { children: ReactNode }) => (
  <h4 className="text-sm font-bold text-slate-800 mb-3">{children}</h4>
);

export const detailTableClass = 'w-full text-sm border-collapse rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm';

export const DetailTableHead = ({ columns }: { columns: string[] }) => (
  <thead>
    <tr className="bg-white border-b border-slate-200">
      {columns.map((col) => (
        <th
          key={col}
          className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide whitespace-nowrap bg-white"
        >
          {col}
        </th>
      ))}
    </tr>
  </thead>
);

export const detailValueCell = 'px-4 py-3 text-slate-700 bg-slate-50/40';
export const detailLabelCell = 'px-4 py-3 text-slate-500 font-medium whitespace-nowrap w-[140px] bg-white';
