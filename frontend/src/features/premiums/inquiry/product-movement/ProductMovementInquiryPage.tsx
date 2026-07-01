import { useState } from 'react';
import { TbArrowsExchange, TbDownload } from 'react-icons/tb';
import Swal from 'sweetalert2';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
    LookupModal,
    type LookupColumn,
} from '@/features/premiums/components';
import ProductMovementFilters from './components/ProductMovementFilters';
import ProductMovementStatusLegend from './components/ProductMovementStatusLegend';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    PRODUCT_LOOKUP,
    MOVEMENT_RECORDS,
    MOVEMENT_STATUS_LEGEND,
    type ProductMovementFilter,
    type ProductMovementRecord,
} from '@/regionAPI/pr/pageHooks/inquiry_product-movement/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const statusLabel = (code: string) =>
    MOVEMENT_STATUS_LEGEND.find((item) => item.code === code)?.label ?? code;

const ProductMovementInquiryPage = () => {
    const [filters, setFilters] = useState<ProductMovementFilter>(INITIAL_FILTER);
    const [results, setResults] = useState<ProductMovementRecord[]>(MOVEMENT_RECORDS);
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

    const handleSearch = () => {
        if (!filters.branchCode.trim()) {
            void Swal.fire({
                title: 'กรุณาระบุรหัสสาขา',
                icon: 'warning',
                confirmButtonColor: '#ea580c',
            });
            return;
        }

        setResults(MOVEMENT_RECORDS);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbArrowsExchange}
                        title="สอบถามการเคลื่อนไหวสินค้าตามสาขา"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สอบถาม' },
                            { label: 'การเคลื่อนไหวสินค้า', active: true },
                        ]}
                    />
                </div>

                <ProductMovementFilters
                    filters={filters}
                    onChange={setFilters}
                    onSearch={handleSearch}
                    onLookupBranch={() =>
                        openLookup(
                            'เลือกสาขา',
                            [
                                { key: 'code', label: 'รหัสสาขา' },
                                { key: 'name', label: 'ชื่อสาขา' },
                            ],
                            BRANCH_LOOKUP,
                            (row) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    branchCode: String(row.code ?? ''),
                                    branchName: String(row.name ?? ''),
                                }));
                                setLookup((l) => ({ ...l, open: false }));
                            },
                        )
                    }
                    onLookupProduct={() =>
                        openLookup(
                            'เลือกสินค้า',
                            [
                                { key: 'code', label: 'รหัสสินค้า' },
                                { key: 'name', label: 'ชื่อสินค้า' },
                            ],
                            PRODUCT_LOOKUP,
                            (row) => {
                                setFilters((prev) => ({
                                    ...prev,
                                    productCode: String(row.code ?? ''),
                                    productName: String(row.name ?? ''),
                                }));
                                setLookup((l) => ({ ...l, open: false }));
                            },
                        )
                    }
                />

                <DashboardMainTable
                    title="ผลการสอบถามการเคลื่อนไหวสินค้า"
                    subtitle="PRODUCT MOVEMENT BY BRANCH"
                    icon={TbArrowsExchange}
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
                        { header: 'วันที่', key: 'date', width: '110px' },
                        {
                            header: '#รับเข้า',
                            render: (row: ProductMovementRecord) =>
                                row.receivedQty != null ? row.receivedQty : '',
                            align: 'right',
                            width: '90px',
                            className: 'font-semibold text-emerald-600',
                        },
                        {
                            header: '#จ่ายออก',
                            render: (row: ProductMovementRecord) =>
                                row.issuedQty != null ? row.issuedQty : '',
                            align: 'right',
                            width: '90px',
                            className: 'font-semibold text-rose-600',
                        },
                        {
                            header: 'เลขเอกสาร',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold',
                            width: '140px',
                        },
                        {
                            header: 'ต้นทุนเข้า/ออก',
                            render: (row: ProductMovementRecord) =>
                                row.cost.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }),
                            align: 'right',
                            width: '120px',
                        },
                        { header: 'รหัสพนักงาน', key: 'employeeCode', width: '110px' },
                        { header: 'รหัสลูกค้า', key: 'customerCode', width: '110px' },
                        { header: 'JOBNO', key: 'jobNo', width: '100px' },
                        {
                            header: 'ราคาขาย',
                            render: (row: ProductMovementRecord) =>
                                row.sellPrice.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }),
                            align: 'right',
                            width: '110px',
                        },
                        {
                            header: 'สถานะ',
                            render: (row: ProductMovementRecord) => (
                                <span
                                    title={statusLabel(row.status)}
                                    className="inline-flex min-w-[2rem] justify-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                                >
                                    {row.status}
                                </span>
                            ),
                            align: 'center',
                            width: '80px',
                        },
                        { header: 'รหัสผู้ใช้งาน', key: 'userId', width: '110px' },
                        { header: 'วันเวลาทำงาน', key: 'workDateTime', width: '150px' },
                    ]}
                />

                <ProductMovementStatusLegend />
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

export default ProductMovementInquiryPage;
