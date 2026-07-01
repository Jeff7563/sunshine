import { useState } from 'react';
import { TbDownload, TbTruck } from 'react-icons/tb';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
    LookupModal,
    type LookupColumn,
} from '@/features/premiums/components';
import StockInTransitFilters from './components/StockInTransitFilters';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PRODUCT_LOOKUP,
    STOCK_IN_TRANSIT_RECORDS,
    type StockInTransitFilter,
    type StockInTransitRecord,
} from '@/regionAPI/pr/pageHooks/inquiry_stock-in-transit/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const StockInTransitInquiryPage = () => {
    const [filters, setFilters] = useState<StockInTransitFilter>(INITIAL_FILTER);
    const [results, setResults] = useState<StockInTransitRecord[]>(STOCK_IN_TRANSIT_RECORDS);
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

    const branchColumns: LookupColumn[] = [
        { key: 'code', label: 'รหัสสาขา' },
        { key: 'name', label: 'ชื่อสาขา' },
    ];

    const productColumns: LookupColumn[] = [
        { key: 'code', label: 'รหัสสินค้า' },
        { key: 'name', label: 'ชื่อสินค้า' },
    ];

    const handleSearch = () => {
        setResults(STOCK_IN_TRANSIT_RECORDS);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbTruck}
                        title="สอบถามสินค้า Stock in transit ยังไม่รับเข้า Stock"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สอบถาม' },
                            { label: 'สินค้า Stock in transit', active: true },
                        ]}
                    />
                </div>

                <StockInTransitFilters
                    filters={filters}
                    onChange={setFilters}
                    onSearch={handleSearch}
                    onLookupFromBranch={() =>
                        openLookup('เลือกสาขาโอนย้าย', branchColumns, BRANCH_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                fromBranchCode: String(row.code ?? ''),
                                fromBranchName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupToBranch={() =>
                        openLookup('เลือกสาขารับโอน', branchColumns, BRANCH_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                toBranchCode: String(row.code ?? ''),
                                toBranchName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupProductFrom={() =>
                        openLookup('จากรหัสสินค้า', productColumns, PRODUCT_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                productFromCode: String(row.code ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupProductTo={() =>
                        openLookup('ถึงรหัสสินค้า', productColumns, PRODUCT_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                productToCode: String(row.code ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                />

                <DashboardMainTable
                    title="สินค้า Stock in transit ยังไม่รับเข้า Stock"
                    subtitle="STOCK IN TRANSIT NOT YET RECEIVED"
                    icon={TbTruck}
                    data={results}
                    isWhiteHeader={true}
                    headerActions={
                        <button
                            type="button"
                            onClick={() => window.alert('Export')}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        { header: 'สาขาโอนย้าย', key: 'fromBranch', width: '130px' },
                        { header: 'สาขารับโอน', key: 'toBranch', width: '130px' },
                        {
                            header: 'รหัสสินค้า',
                            key: 'productCode',
                            className: 'text-primary-600 font-bold',
                            width: '130px',
                        },
                        { header: 'ชื่อสินค้า', key: 'productName' },
                        {
                            header: 'จำนวนโอน',
                            key: 'transferQty',
                            align: 'right',
                            width: '100px',
                            className: 'font-bold text-slate-900',
                        },
                        { header: 'พนักงานโอน', key: 'transferEmployee', width: '120px' },
                        { header: 'วันที่ใบโอน', key: 'transferDate', width: '120px' },
                        {
                            header: 'เลขที่ใบโอน',
                            key: 'transferDocNo',
                            className: 'text-primary-600 font-bold',
                            width: '150px',
                        },
                    ]}
                />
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

            <ScrollToTop />
        </div>
    );
};

export default StockInTransitInquiryPage;
