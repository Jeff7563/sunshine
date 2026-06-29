import type { IconType } from 'react-icons';
import type { RefObject, ReactNode } from 'react';
import { TbArrowLeft } from 'react-icons/tb';
import { Button, PageHeader } from '@/components';
import { ScrollToTop } from '@/features/premiums/components';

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
    scrollRef: RefObject<HTMLDivElement | null>;
    footer?: ReactNode;
};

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
    <div className="flex min-h-full flex-col bg-white xl:overflow-hidden">
        <div className="sticky top-0 z-10 flex shrink-0 flex-col gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:gap-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-4 lg:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 sm:h-10 sm:w-10"
                >
                    <TbArrowLeft size={20} />
                </button>

                <div className="hidden h-6 w-px bg-gray-200 sm:block" />

                <div className="min-w-0 flex-1">
                    <PageHeader icon={icon} title={title} breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end sm:gap-3">{actions}</div>
        </div>

        <div className="flex-1 xl:overflow-hidden">
            <div className="flex flex-col xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_320px] xl:overflow-hidden">
                <div
                    ref={scrollRef}
                    className="order-2 overflow-y-auto px-4 py-4 md:px-6 md:py-6 lg:px-8 xl:order-1"
                >
                    <div className="border-b border-gray-200 pb-4 md:pb-6 print:hidden">{filters}</div>
                    {results ? <div className="pt-4 md:pt-6">{results}</div> : null}
                </div>

                <div className="order-1 border-b border-gray-200 bg-white px-4 py-4 md:px-6 md:py-6 xl:order-2 xl:border-b-0 xl:border-l xl:overflow-y-auto print:hidden">
                    {optionsPanel}
                </div>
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
