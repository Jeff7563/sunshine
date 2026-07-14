import type { IconType } from 'react-icons';
import type { RefObject, ReactNode } from 'react';
import { TbFileSearch } from 'react-icons/tb';
import { Button } from '@/components';
import ScrollToTop from '@/components/layout/ScrollToTop';
import { PremiumsPageHeader } from './PremiumsPageHeader';

type BreadcrumbItem = {
    label: string;
    active?: boolean;
    onClick?: () => void;
};

type ReportPageShellProps = {
    icon: IconType;
    title: string;
    breadcrumbs: BreadcrumbItem[];
    onBack: () => void;
    actions: ReactNode;
    filters: ReactNode;
    optionsPanel: ReactNode;
    results?: ReactNode;
    scrollRef: RefObject<HTMLDivElement>;
    footer?: ReactNode;
};

/**
 * Shell สำหรับหน้ารายงาน premiums
 * หัวข้อใช้ PremiumsPageHeader (แบบ stock/receive) + เลย์เอาต์ที่ไม่ยุบบนจอใหญ่
 */
const ReportPageShell = ({
    icon,
    title,
    breadcrumbs,
    onBack,
    actions,
    filters,
    optionsPanel,
    results,
    scrollRef,
    footer,
}: ReportPageShellProps) => (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col bg-white">
        <div className="sticky top-0 z-10 shrink-0 border-b border-gray-200 bg-white px-4 py-3.5 md:px-6 lg:px-8">
            <PremiumsPageHeader
                icon={icon}
                title={title}
                breadcrumbs={breadcrumbs}
                onBack={onBack}
            >
                {actions}
            </PremiumsPageHeader>
        </div>

        <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
            <div
                ref={scrollRef}
                className="order-2 min-w-0 px-4 py-4 md:px-6 md:py-6 lg:order-1 lg:px-8"
            >
                <div className="border-b border-gray-200 pb-4 md:pb-6 print:hidden">{filters}</div>
                <div className="pt-4 md:pt-6">
                    {results ?? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 px-6 py-16 text-center">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-primary-500 shadow-sm">
                                <TbFileSearch size={24} />
                            </div>
                            <p className="text-sm font-semibold text-gray-700">ยังไม่มีผลรายงาน</p>
                            <p className="max-w-sm text-xs text-gray-400">
                                กำหนดเงื่อนไขแล้วกด &quot;ประมวลผลหน้าจอ&quot; เพื่อแสดงผล
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="order-1 border-b border-gray-200 bg-white px-4 py-4 md:px-6 md:py-6 lg:order-2 lg:border-b-0 lg:border-l print:hidden">
                {optionsPanel}
            </div>
        </div>

        {footer}
        <ScrollToTop containerRef={scrollRef} />
    </div>
);

export default ReportPageShell;

export const reportActionButtons = {
    wrap: 'flex flex-wrap items-center gap-2 sm:gap-3',
};

export { Button };
