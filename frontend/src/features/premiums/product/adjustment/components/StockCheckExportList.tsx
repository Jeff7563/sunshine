import React, { useState } from 'react';
import { TbDatabaseExport, TbDownload, TbFolder } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import type { DateFilterValue } from '@/components/data-display';
import FeatureCard from '@/components/data-display/FeatureCard';
import type { StockCheckExportRecord } from '../stockCheckExportConstants';

interface StockCheckExportListProps {
    records: StockCheckExportRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: StockCheckExportRecord) => void;
    onBack: () => void;
}

const StockCheckExportList: React.FC<StockCheckExportListProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onEdit,
    onBack,
}) => {
    const [dateFilter, setDateFilter] = useState<DateFilterValue>({
        mode: 'range',
        from: '',
        to: '',
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbDatabaseExport}
                        title="Export Data เพื่อ Check Stock"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'รายการปรับปรุงสินค้า' },
                            { label: 'Export เช็คสต็อก', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbDatabaseExport}
                        title="สร้าง Export ใหม่"
                        description="Export ข้อมูลสต็อกเพื่อตรวจนับและเช็คสต็อก"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="ประวัติการ Export"
                    subtitle="STOCK CHECK EXPORT HISTORY"
                    icon={TbFolder}
                    isWhiteHeader={true}
                    data={records.filter(
                        r =>
                            (r.exportNo ?? '').toLowerCase().includes(search.toLowerCase()) ||
                            (r.branchName ?? '').toLowerCase().includes(search.toLowerCase()),
                    )}
                    searchConfig={{
                        value: search,
                        onChange: setSearch,
                        placeholder: 'ค้นหาเลขที่ Export, สาขา...',
                    }}
                    onAsk={() => window.alert('สอบถามข้อมูล')}
                    dateFilter={{
                        value: dateFilter,
                        onChange: setDateFilter,
                        label: 'กรองวันที่',
                    }}
                    headerActions={
                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่ Export',
                            key: 'exportNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '160px',
                        },
                        { header: 'วันที่ Export', key: 'exportDate', width: '130px' },
                        { header: 'สาขา', key: 'branchName' },
                        {
                            header: 'ประเภท',
                            render: (item: StockCheckExportRecord) => {
                                const labels: Record<string, string> = {
                                    location: 'ที่เก็บ',
                                    group: 'กลุ่ม',
                                    productCode: 'รหัสสินค้า',
                                    brand: 'ยี่ห้อ',
                                };
                                return labels[item.exportType] ?? item.exportType;
                            },
                            width: '120px',
                        },
                        {
                            header: 'สถานะ',
                            render: (item: StockCheckExportRecord) => (
                                <span
                                    className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                        item.status === 'exported'
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            : 'bg-amber-50 text-amber-600 border-amber-100'
                                    }`}
                                >
                                    {item.status === 'exported' ? 'Export แล้ว' : 'ร่าง'}
                                </span>
                            ),
                            align: 'center',
                        },
                    ]}
                    onRowClick={onEdit}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default StockCheckExportList;
