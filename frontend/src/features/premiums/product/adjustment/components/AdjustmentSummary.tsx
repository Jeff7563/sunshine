import React, { useState } from 'react';
import { TbAdjustments, TbDownload, TbFolder, TbEdit, TbX } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface AdjustmentSummaryProps {
    onNew: () => void;
    onEdit: (record: any) => void;
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onDelete?: (id: number, e: React.MouseEvent) => void;
}

export const AdjustmentSummary: React.FC<AdjustmentSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch,
    onDelete
}) => {
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbAdjustments}
                        title="บันทึกปรับปรุงยอดสินค้า"
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ปรับปรุงสต๊อกสินค้า', active: true }
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                <div className="max-w-md">
                    <FeatureCard
                        icon={TbAdjustments}
                        title="บันทึกปรับปรุงยอดสินค้า"
                        description="สร้างรายการปรับปรุงยอดสต๊อกสินค้าพรีเมียม"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                {/* History Table Standard V4 */}
                <DashboardMainTable
                    title="รายการใบปรับปรุงล่าสุด"
                    subtitle="RECENT STOCK ADJUSTMENT RECORDS"
                    icon={TbFolder}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        (r.reason && r.reason.toLowerCase().includes(search.toLowerCase()))
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่เอกสาร, เหตุผล..."
                    }}
                    onAsk={() => window.alert('สอบถามข้อมูล')}
                    dateFilter={{
                        value: dateFilter,
                        onChange: (val) => setDateFilter(val),
                        label: 'กรองวันที่'
                    }}
                    headerActions={
                        <button
                            type="button"
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่ใบปรับปรุง',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่ปรับปรุง', key: 'date', width: '140px' },
                        { header: 'พนักงาน', key: 'staff', width: '180px' },
                        { header: 'สาเหตุการปรับ', key: 'reason' },
                        {
                            header: 'ยอดรวม',
                            render: (item: any) => item.totalValue ? item.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00',
                            align: 'right',
                            className: 'font-bold text-slate-900',
                            width: '140px'
                        },
                        {
                            header: 'สถานะ',
                            render: (item: any) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {item.status || 'เรียบร้อย'}
                                </span>
                            ),
                            align: 'center',
                            width: '120px'
                        }
                    ]}
                    onRowClick={onEdit}
                    isWhiteHeader={true}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
