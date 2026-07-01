import { useState } from 'react';
import { TbBox, TbDownload } from 'react-icons/tb';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
    LookupModal,
    type LookupColumn,
} from '@/features/premiums/components';
import StockBalanceFilters from './components/StockBalanceFilters';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PART_LOOKUP,
    BRAND_LOOKUP,
    GROUP_LOOKUP,
    STOCK_BALANCE_RECORDS,
    formatAmount,
    type StockBalanceFilter,
    type StockBalanceRecord,
} from '@/regionAPI/pr/pageHooks/inquiry_stock-balance/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const StockBalanceInquiryPage = () => {
    const [filters, setFilters] = useState<StockBalanceFilter>(INITIAL_FILTER);
    const [results, setResults] = useState<StockBalanceRecord[]>(STOCK_BALANCE_RECORDS);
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

    const branchColumns: LookupColumn[] = [
        { key: 'code', label: 'รหัสสาขา' },
        { key: 'name', label: 'ชื่อสาขา' },
    ];

    const handleSearch = () => {
        setResults(STOCK_BALANCE_RECORDS);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbBox}
                        title="สอบถามสินค้าตามสาขา"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สอบถาม' },
                            { label: 'สอบถามสินค้าคงเหลือ', active: true },
                        ]}
                    />
                </div>

                <StockBalanceFilters
                    filters={filters}
                    onChange={setFilters}
                    onSearch={handleSearch}
                    onLookupBranch={() =>
                        openLookup('เลือกสาขา', branchColumns, BRANCH_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                branchCode: String(row.code ?? ''),
                                branchName: String(row.name ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupPart={() =>
                        openLookup('เลือกรหัสอะไหล่', codeNameColumns, PART_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                partCode: String(row.code ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupBrand={() =>
                        openLookup('เลือกรหัสยี่ห้อ', codeNameColumns, BRAND_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                brandCode: String(row.code ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                    onLookupGroup={() =>
                        openLookup('เลือกรหัสกลุ่ม', codeNameColumns, GROUP_LOOKUP, (row) => {
                            setFilters((prev) => ({
                                ...prev,
                                groupCode: String(row.code ?? ''),
                            }));
                            setLookup((l) => ({ ...l, open: false }));
                        })
                    }
                />

                <DashboardMainTable
                    title="สินค้าคงเหลือตามสาขา"
                    subtitle="STOCK BALANCE BY BRANCH"
                    icon={TbBox}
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
                        { header: 'รหัสสาขา', key: 'branchCode', width: '90px' },
                        {
                            header: 'รหัสสินค้า',
                            key: 'productCode',
                            className: 'text-primary-600 font-bold',
                            width: '120px',
                        },
                        { header: 'ชื่อสินค้า', key: 'productName', width: '160px' },
                        {
                            header: 'ยอด Onhand',
                            render: (row: StockBalanceRecord) => formatAmount(row.onhandQty),
                            align: 'right',
                            width: '100px',
                            className: 'font-semibold',
                        },
                        {
                            header: 'ยอดจ่ายได้',
                            render: (row: StockBalanceRecord) => formatAmount(row.availableQty),
                            align: 'right',
                            width: '100px',
                            className: 'font-semibold text-emerald-600',
                        },
                        { header: 'ยี่ห้อ', key: 'brand', width: '90px' },
                        { header: 'รุ่น', key: 'model', width: '90px' },
                        {
                            header: 'ราคาขาย 1',
                            render: (row: StockBalanceRecord) => formatAmount(row.sellPrice1),
                            align: 'right',
                            width: '100px',
                        },
                        {
                            header: 'ราคาขาย 2',
                            render: (row: StockBalanceRecord) => formatAmount(row.sellPrice2),
                            align: 'right',
                            width: '100px',
                        },
                        {
                            header: 'ราคาขาย 3',
                            render: (row: StockBalanceRecord) => formatAmount(row.sellPrice3),
                            align: 'right',
                            width: '100px',
                        },
                        {
                            header: 'ราคาขาย 4',
                            render: (row: StockBalanceRecord) => formatAmount(row.sellPrice4),
                            align: 'right',
                            width: '100px',
                        },
                        { header: 'ที่เก็บ', key: 'storageLocation', width: '90px' },
                        { header: 'สินค้าแทน', key: 'substituteProduct', width: '100px' },
                        {
                            header: 'Net',
                            render: (row: StockBalanceRecord) => formatAmount(row.net),
                            align: 'right',
                            width: '90px',
                        },
                        { header: 'กลุ่มสินค้า', key: 'productGroup', width: '110px' },
                        {
                            header: 'จำนวนค้างรับ',
                            render: (row: StockBalanceRecord) => formatAmount(row.pendingReceiptQty),
                            align: 'right',
                            width: '110px',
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

export default StockBalanceInquiryPage;
