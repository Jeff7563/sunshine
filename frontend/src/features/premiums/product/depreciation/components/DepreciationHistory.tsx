import React from 'react';
import {
    TbTrendingDown,
    TbPlus,
    TbDownload,
    TbFolder,
    TbEdit,
    TbX,
    TbCalendar,
} from 'react-icons/tb';
import {
    PageHeader,
    DashboardMainTable,
    ScrollToTop,
} from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface DepreciationRecord {
    id?: number;
    docNo: string;
    date: string;
    staff: string;
    branch: string;
    itemsCount: number;
    totalValue: number;
    status: string;
}

interface DepreciationHistoryProps {
    records: DepreciationRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: DepreciationRecord) => void;
    onDelete?: (id: number, e: React.MouseEvent) => void;
    onExport: () => void;
    onBack?: () => void;
}

const DepreciationHistory: React.FC<DepreciationHistoryProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onEdit,
    onDelete,
    onExport,
    onBack,
}) => {
    const [dateFilter, setDateFilter] = React.useState<any>({
        mode: 'range',
        from: '',
        to: '',
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbTrendingDown}
                        title="บันทึกตัดค่าเสื่อมสินค้า"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ตัดค่าเสื่อมสินค้า', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbPlus}
                        title="บันทึกตัดค่าเสื่อมใหม่"
                        description="ลงทะเบียนรายการปรับลดค่าเสื่อมสินค้าพรีเมียม"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="รายการตัดค่าเสื่อมล่าสุด"
                    subtitle="RECENT INVENTORY DEPRECIATION HISTORY"
                    icon={TbFolder}
                    data={records.filter(
                        (r) =>
                            r.docNo.toLowerCase().includes(search.toLowerCase()) ||
                            r.staff?.toLowerCase().includes(search.toLowerCase()) ||
                            r.branch?.toLowerCase().includes(search.toLowerCase()),
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: 'ค้นหาเลขที่เอกสาร, พนักงาน, สาขา...',
                    }}
                    onAsk={() => window.alert('สอบถามข้อมูล')}
                    dateFilter={{
                        value: dateFilter,
                        onChange: (val) => setDateFilter(val),
                        label: 'กรองวันที่',
                    }}
                    headerActions={
                        <button
                            onClick={onExport}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่เอกสาร',
                            render: (item: DepreciationRecord) => (
                                <div className="flex flex-col">
                                    <span className="text-primary-600 font-bold group-hover:underline">
                                        {item.docNo}
                                    </span>
                                    <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                        <TbCalendar size={12} />
                                        <span>{item.date}</span>
                                    </div>
                                </div>
                            ),
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                            width: '180px',
                        },
                        {
                            header: 'พนักงานบันทึก',
                            key: 'staff',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                            width: '140px',
                        },
                        {
                            header: 'คลัง / สาขา',
                            key: 'branch',
                            align: 'center',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                            width: '120px',
                        },
                        {
                            header: 'จำนวนรายการ',
                            render: (item: DepreciationRecord) => `${item.itemsCount} รายการ`,
                            align: 'center',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                            width: '140px',
                        },
                        {
                            header: 'มูลค่ารวมที่ลดลง',
                            render: (item: DepreciationRecord) =>
                                item.totalValue.toLocaleString('th-TH', {
                                    minimumFractionDigits: 2,
                                }),
                            align: 'right',
                            className: 'font-bold text-rose-600',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                        },
                        {
                            header: 'สถานะ',
                            render: (item: DepreciationRecord) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {item.status}
                                </span>
                            ),
                            align: 'center',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3',
                        },
                        {
                            header: 'จัดการ',
                            headerClassName:
                                'bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3',
                            render: (item: DepreciationRecord) => (
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEdit(item);
                                        }}
                                        className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                                        title="แก้ไขรายการ"
                                    >
                                        <TbEdit size={18} />
                                    </button>
                                    {onDelete && item.id != null && (
                                        <button
                                            onClick={(e) => onDelete(item.id!, e)}
                                            className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                            title="ลบรายการ"
                                        >
                                            <TbX size={18} />
                                        </button>
                                    )}
                                </div>
                            ),
                            align: 'center',
                            width: '80px',
                        },
                    ]}
                    onRowClick={onEdit}
                    isWhiteHeader={true}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default DepreciationHistory;
