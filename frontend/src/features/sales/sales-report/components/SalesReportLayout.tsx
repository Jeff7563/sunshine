import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';
import { TbPrinter, TbDownload, TbPlayerPlay } from 'react-icons/tb';
import { PageHeader } from '@/components';

export interface SalesReportLayoutProps {
  title: string;
  icon?: any;
  breadcrumbs: { label: string; onClick?: () => void; active?: boolean }[];
  onExport: () => void;
  onProcess: () => void;
  filterForm: ReactNode;
  resultContent: ReactNode;
  rightPanel: ReactNode;
  scrollRef?: React.RefObject<HTMLDivElement>;
  modals?: ReactNode;
}

export const SalesReportLayout = ({
  title,
  icon,
  breadcrumbs,
  onExport,
  onProcess,
  filterForm,
  resultContent,
  rightPanel,
  scrollRef,
  modals
}: SalesReportLayoutProps) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      {/* ── Top Bar ────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-10 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all border border-gray-100 shadow-inner"
          >
            <FaArrowLeft size={16} />
          </button>
          <PageHeader
            icon={icon}
            title={title}
            breadcrumbs={breadcrumbs}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbDownload size={18} className="text-gray-400" /> Export Excel
          </button>

          <button
            onClick={() => globalThis.print()}
            className="flex items-center gap-2 px-6 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all shadow-sm"
          >
            <TbPrinter size={18} className="text-gray-400" /> Print
          </button>

          <button
            onClick={onProcess}
            className="flex items-center gap-3 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-[13px] font-bold border border-orange-400 transition-all shadow-xl shadow-orange-200/50"
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left: Filter Form & Results */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-5 border-r border-gray-100">
          <div className="grid grid-cols-2 gap-5">
            {filterForm}
          </div>
          {resultContent}
        </div>

        {/* Right: Filter Panel */}
        <div className="w-[280px] shrink-0 overflow-y-auto p-6 space-y-6 bg-white border-l border-gray-100">
          {rightPanel}
        </div>
      </div>

      {/* Modals */}
      {modals}
    </div>
  );
};

export default SalesReportLayout;
