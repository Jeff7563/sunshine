import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { TbPrinter, TbDownload, TbPlayerPlay, TbArrowLeft } from 'react-icons/tb';
import { PageHeader, Button } from '@/components';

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
        <div className="flex-1 flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50"
          >
            <TbArrowLeft size={20} />
          </button>

          <div className="h-6 w-px bg-gray-200" />

          <PageHeader
            icon={icon}
            title={title}
            breadcrumbs={breadcrumbs}
          />
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            icon={TbDownload}
            onClick={onExport}
          >
            Export Excel
          </Button>

          <Button
            variant="dark"
            icon={TbPrinter}
            onClick={() => globalThis.print()}
          >
            Print
          </Button>

          <Button
            variant="primary"
            icon={TbPlayerPlay}
            onClick={onProcess}
          >
            ประมวลผลหน้าจอ
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="grid h-full grid-cols-[minmax(0,1fr)_320px] overflow-hidden">
          <div ref={scrollRef} className="overflow-y-auto px-8 py-6">
            <div className="border-b border-gray-200 pb-6 print:hidden">
              <div className="col-span-2">{filterForm}</div>
            </div>
            <div className="pt-6">{resultContent}</div>
          </div>

          <div className="overflow-y-auto border-l border-gray-200 bg-white px-6 py-6 print:hidden">
            {rightPanel}
          </div>
        </div>
      </div>

      {modals}
    </div>
  );
};

export default SalesReportLayout;
