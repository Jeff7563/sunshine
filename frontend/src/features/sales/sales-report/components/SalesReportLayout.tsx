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
    <div className="flex min-h-full flex-col bg-white overflow-hidden">
      <div className="sticky top-0 z-10 bg-white px-8 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
        <div className="flex-1 flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-orange-200 bg-orange-50 text-orange-600 transition-colors hover:bg-orange-100"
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
            className="flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-5 py-2.5 text-[13px] font-bold text-orange-700 transition-colors hover:bg-orange-100"
          >
            <TbDownload size={18} className="text-orange-500" /> Export Excel
          </button>

          <button
            onClick={() => globalThis.print()}
            className="flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-5 py-2.5 text-[13px] font-bold text-orange-700 transition-colors hover:bg-orange-100"
          >
            <TbPrinter size={18} className="text-orange-500" /> Print
          </button>

          <button
            onClick={onProcess}
            className="flex items-center gap-3 rounded-lg bg-orange-500 px-6 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-orange-600"
          >
            <TbPlayerPlay size={18} /> ประมวลผลหน้าจอ
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="grid h-full grid-cols-[minmax(0,1fr)_320px] overflow-hidden">
          <div ref={scrollRef} className="overflow-y-auto px-8 py-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-b border-gray-200 pb-6">
              {filterForm}
            </div>
            <div className="pt-6">{resultContent}</div>
          </div>

          <div className="overflow-y-auto border-l border-gray-200 bg-white px-6 py-6">
            {rightPanel}
          </div>
        </div>
      </div>

      {modals}
    </div>
  );
};

export default SalesReportLayout;
