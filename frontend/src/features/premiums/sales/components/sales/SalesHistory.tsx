import React from 'react';
import { TbReceipt, TbChartBar, TbDownload, TbSearch } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface SalesHistoryProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    dateFilter: any;
    setDateFilter: (val: any) => void;
    setView: (view: 'list' | 'entry') => void;
    onAsk: () => void;
    onBack?: () => void;
}

const SalesHistory: React.FC<SalesHistoryProps> = ({
    records, search, setSearch, dateFilter, setDateFilter, setView, onAsk, onBack
}) => {
    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbReceipt}
                        title="บันทึกขายสินค้า / บริการหน้าร้าน"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ขายสินค้า/บริการ', active: true }
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                <div className="max-w-md">
                    <FeatureCard
                        icon={TbReceipt}
                        title="บันทึกขายสินค้า"
                        description="บันทึกขายสินค้าพรีเมียมและบริการหน้าร้าน"
                        variant="accent"
                        onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    />
                </div>

                {/* History Table Standard V4 */}
                <DashboardMainTable
                    title="รายงานการขาย"
                    subtitle="สรุปยอดขายและรายการสินค้าที่ขายล่าสุด"
                    icon={TbChartBar}
                    data={records}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่ใบ, ลูกค้า..."
                    }}
                    dateFilter={{
                        value: dateFilter,
                        onChange: setDateFilter,
                        label: 'วันที่ขาย'
                    }}
                    onAsk={onAsk}
                    headerActions={
                        <button className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95" title="Export Excel" onClick={() => {}}>
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    isWhiteHeader={true}
                    columns={[
                        { header: 'วันที่', key: 'date', width: '120px', className: 'text-slate-700' },
                        { 
                            header: 'เลขที่ใบ', 
                            key: 'docNo', 
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '180px'
                        },
                        { header: 'ลูกค้า', key: 'customer', className: 'text-slate-700' },
                        { header: 'รายการ', key: 'items', className: 'text-slate-700' },
                        { header: 'ยอดรวม', key: 'total', align: 'right', className: 'font-bold text-slate-900' },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${item.status === 'ชำระแล้ว' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                                    {item.status}
                                </span>
                            ),
                            align: 'center' 
                        },
                    ]}
                    emptyMessage="ยังไม่มีบันทึกรายงานการขาย"
                    onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default SalesHistory;
