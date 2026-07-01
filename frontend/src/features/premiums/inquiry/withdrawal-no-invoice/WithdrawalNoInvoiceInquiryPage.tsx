import { useMemo, useState } from 'react';
import { TbDownload, TbPrinter, TbReceipt } from 'react-icons/tb';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
    LookupModal,
    type LookupColumn,
} from '@/features/premiums/components';
import WithdrawalNoInvoiceFilters from './components/WithdrawalNoInvoiceFilters';
import {
    INITIAL_FILTER,
    BRANCH_LOOKUP,
    WITHDRAWAL_NO_INVOICE_RECORDS,
    formatAmount,
    type WithdrawalNoInvoiceFilter,
    type WithdrawalNoInvoiceRecord,
} from '@/regionAPI/pr/pageHooks/inquiry_withdrawal-no-invoice/constants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

const WithdrawalNoInvoiceInquiryPage = () => {
    const [filters, setFilters] = useState<WithdrawalNoInvoiceFilter>(INITIAL_FILTER);
    const [results, setResults] = useState<WithdrawalNoInvoiceRecord[]>(
        WITHDRAWAL_NO_INVOICE_RECORDS,
    );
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

    const displayResults = useMemo(() => {
        if (!filters.sortByJob) return results;
        return [...results].sort((a, b) => a.jobNo.localeCompare(b.jobNo));
    }, [results, filters.sortByJob]);

    const handleSearch = () => {
        setResults(WITHDRAWAL_NO_INVOICE_RECORDS);
    };

    const handleRowDoubleClick = (row: WithdrawalNoInvoiceRecord) => {
        window.alert(`แก้ไขสถานะใบยืมสินค้า: ${row.docNo}`);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbReceipt}
                        title="สอบถามใบเบิกที่ยังไม่ออกใบกำกับภาษี"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'สอบถาม' },
                            { label: 'ใบเบิกที่ยังไม่ออกใบกำกับภาษี', active: true },
                        ]}
                    />
                </div>

                <WithdrawalNoInvoiceFilters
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
                />

                <DashboardMainTable
                    title="ใบเบิกที่ยังไม่ออกใบกำกับภาษี"
                    subtitle="WITHDRAWAL WITHOUT TAX INVOICE"
                    icon={TbReceipt}
                    data={displayResults}
                    isWhiteHeader={true}
                    headerActions={
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => window.alert('Export To File')}
                                className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={18} /> Export To File
                            </button>
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                                title="พิมพ์"
                            >
                                <TbPrinter size={18} />
                            </button>
                        </div>
                    }
                    columns={[
                        {
                            header: 'เลขใบเบิก',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold',
                            width: '140px',
                        },
                        { header: 'วันที่', key: 'date', width: '110px' },
                        { header: 'รหัสสาขา', key: 'branchCode', width: '90px' },
                        { header: 'รหัสลูกค้า', key: 'customerCode', width: '110px' },
                        { header: 'ชื่อลูกค้า', key: 'customerFirstName', width: '130px' },
                        { header: 'นามสกุล', key: 'customerLastName', width: '130px' },
                        {
                            header: 'จำนวนเงิน',
                            render: (row: WithdrawalNoInvoiceRecord) => formatAmount(row.amount),
                            align: 'right',
                            width: '110px',
                        },
                        {
                            header: 'จำนวนภาษี',
                            render: (row: WithdrawalNoInvoiceRecord) => formatAmount(row.taxAmount),
                            align: 'right',
                            width: '110px',
                        },
                        {
                            header: 'ยอดรวม',
                            render: (row: WithdrawalNoInvoiceRecord) => formatAmount(row.total),
                            align: 'right',
                            width: '110px',
                            className: 'font-bold text-slate-900',
                        },
                        { header: 'เลขที่ JOB', key: 'jobNo', width: '120px' },
                        {
                            header: 'สถานะ',
                            render: (row: WithdrawalNoInvoiceRecord) => (
                                <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-600">
                                    {row.status || 'รอออกใบกำกับ'}
                                </span>
                            ),
                            align: 'center',
                            width: '130px',
                        },
                    ]}
                    onRowDoubleClick={handleRowDoubleClick}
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

export default WithdrawalNoInvoiceInquiryPage;
