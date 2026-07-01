import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbArrowLeft, TbDownload, TbExchange, TbPlayerPlay, TbPrinter } from 'react-icons/tb';
import { Button, PageHeader } from '@/components';
import {
    LookupModal,
    ScrollToTop,
    type LookupColumn,
} from '@/features/premiums/components';
import TransferReportFilters from './components/TransferReportFilters';
import TransferReportOptionsPanel from './components/TransferReportOptionsPanel';
import TransferReportTable from './components/TransferReportTable';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    WAREHOUSE_LOOKUP,
    PRODUCT_LOOKUP,
    PRODUCT_GROUP_LOOKUP,
    type TransferReportFilter,
} from '@/regionAPI/pr/pageHooks/reports_transfer/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const TransferReportPage = () => {
    const navigate = useNavigate();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [filters, setFilters] = useState<TransferReportFilter>(INITIAL_FILTER);
    const [showResult, setShowResult] = useState(false);
    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void,
    ) => {
        setLookup({ open: true, title, columns, data, onSelect });
    };

    const codeNameColumns: LookupColumn[] = [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'ชื่อ' },
    ];

    const handleScreen = () => {
        setShowResult(true);
        setTimeout(() => {
            scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }, 100);
    };

    return (
        <div className="flex min-h-full flex-col bg-white xl:overflow-hidden">
            <div className="sticky top-0 z-10 flex shrink-0 flex-col gap-3 border-b border-gray-200 bg-white px-4 py-3 sm:gap-4 md:flex-row md:items-center md:justify-between md:px-6 md:py-4 lg:px-8">
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50"
                    >
                        <TbArrowLeft size={20} />
                    </button>

                    <div className="hidden h-6 w-px bg-gray-200 sm:block" />

                    <PageHeader
                        icon={TbExchange}
                        title="รายงานการโอนย้าย"
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                            { label: 'รายงาน', onClick: () => navigate('/premiums/reports') },
                            { label: 'รายงานการโอนย้าย', active: true },
                        ]}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <Button
                        variant="outline"
                        icon={TbDownload}
                        onClick={() => window.alert('Export')}
                    >
                        Export Excel
                    </Button>

                    <Button variant="dark" icon={TbPrinter} onClick={() => window.print()}>
                        Print
                    </Button>

                    <Button variant="primary" icon={TbPlayerPlay} onClick={handleScreen}>
                        ประมวลผลหน้าจอ
                    </Button>
                </div>
            </div>

            <div className="flex-1 xl:overflow-hidden">
                <div className="flex flex-col xl:grid xl:h-full xl:grid-cols-[minmax(0,1fr)_320px] xl:overflow-hidden">
                    <div ref={scrollRef} className="order-2 overflow-y-auto px-4 py-4 md:px-6 md:py-6 lg:px-8 xl:order-1">
                        <div className="border-b border-gray-200 pb-6 print:hidden">
                            <TransferReportFilters
                                filters={filters}
                                onChange={setFilters}
                                onLookupBranch={() =>
                                    openLookup('เลือกสาขา', codeNameColumns, BRANCH_LOOKUP, (row) => {
                                        setFilters((prev) => ({
                                            ...prev,
                                            branchCode: String(row.code ?? ''),
                                            branchName: String(row.name ?? ''),
                                        }));
                                        setLookup((l) => ({ ...l, open: false }));
                                    })
                                }
                                onLookupFromWarehouse={() =>
                                    openLookup('เลือกคลังต้นทาง', codeNameColumns, WAREHOUSE_LOOKUP, (row) => {
                                        setFilters((prev) => ({
                                            ...prev,
                                            fromWarehouseCode: String(row.code ?? ''),
                                            fromWarehouseName: String(row.name ?? ''),
                                        }));
                                        setLookup((l) => ({ ...l, open: false }));
                                    })
                                }
                                onLookupToWarehouse={() =>
                                    openLookup('เลือกคลังปลายทาง', codeNameColumns, WAREHOUSE_LOOKUP, (row) => {
                                        setFilters((prev) => ({
                                            ...prev,
                                            toWarehouseCode: String(row.code ?? ''),
                                            toWarehouseName: String(row.name ?? ''),
                                        }));
                                        setLookup((l) => ({ ...l, open: false }));
                                    })
                                }
                                onLookupFromProduct={() =>
                                    openLookup(
                                        'เลือกรหัสสินค้า',
                                        codeNameColumns,
                                        PRODUCT_LOOKUP,
                                        (row) => {
                                            setFilters((prev) => ({
                                                ...prev,
                                                fromProductCode: String(row.code ?? ''),
                                            }));
                                            setLookup((l) => ({ ...l, open: false }));
                                        },
                                    )
                                }
                                onLookupProductGroup={() =>
                                    openLookup(
                                        'เลือกกลุ่มสินค้า',
                                        codeNameColumns,
                                        PRODUCT_GROUP_LOOKUP,
                                        (row) => {
                                            setFilters((prev) => ({
                                                ...prev,
                                                productGroupCode: String(row.code ?? ''),
                                                productGroupName: String(row.name ?? ''),
                                            }));
                                            setLookup((l) => ({ ...l, open: false }));
                                        },
                                    )
                                }
                            />
                        </div>

                        <div className="pt-6">
                            {showResult ? <TransferReportTable data={[]} /> : null}
                        </div>
                    </div>

                    <div className="order-1 border-b border-gray-200 bg-white px-4 py-4 md:px-6 md:py-6 xl:order-2 xl:border-b-0 xl:border-l xl:overflow-y-auto print:hidden">
                        <TransferReportOptionsPanel filters={filters} onChange={setFilters} />
                    </div>
                </div>
            </div>

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={lookup.onSelect}
                onClose={() => setLookup((l) => ({ ...l, open: false }))}
                selectOnRowClick
            />

            <ScrollToTop containerRef={scrollRef} />
        </div>
    );
};

export default TransferReportPage;
