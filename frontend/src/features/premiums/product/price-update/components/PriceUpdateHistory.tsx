import React from 'react';
import { TbPlus, TbHistory, TbCurrencyDollar, TbPackage, TbTrendingUp, TbSearch } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, SearchBar, SummaryCard } from '@/features/stock/components';

interface PriceUpdateRecord {
    docNo: string;
    date: string;
    staff: string;
    count: number;
    status: 'U' | 'P';
}

interface PriceUpdateHistoryProps {
    records: PriceUpdateRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNewEntry: () => void;
    onRowClick: (record: PriceUpdateRecord) => void;
}

const PriceUpdateHistory: React.FC<PriceUpdateHistoryProps> = ({
    records,
    search,
    setSearch,
    onNewEntry,
    onRowClick
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8">
            {/* Header Section Standard V4 */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <PageHeader
                    icon={TbCurrencyDollar}
                    title="ปรับปรุงราคาขาย"
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ปรับปรุงราคาขาย', active: true }
                    ]}
                />
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={onNewEntry}
                        className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-primary-600 text-white rounded-2xl font-bold text-sm hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 group"
                    >
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        บันทึกราคาใหม่
                    </button>
                </div>
            </div>

            {/* Statistics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard label="รออัปเดตราคา" value="3" unit="รายการ" icon={TbHistory} color="orange" />
                <SummaryCard label="รายการราคาทั้งหมด" value="1,280" unit="SKU" icon={TbPackage} color="indigo" />
                <SummaryCard label="การปรับเปลี่ยนล่าสุด" value="10:30" unit="วันนี้" icon={TbTrendingUp} color="emerald" />
            </div>

            {/* History Table Standard V4 */}
            <DashboardMainTable
                title="ประวัติการปรับปรุงราคาล่าสุด"
                subtitle="Multi-Level Pricing History"
                icon={TbHistory}
                data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.staff.toLowerCase().includes(search.toLowerCase()))}
                columns={[
                    {
                        header: 'เลขที่เอกสาร',
                        key: 'docNo',
                        className: 'text-primary-600 font-black tracking-tight group-hover:underline',
                        width: '180px'
                    },
                    { header: 'วันที่ปรับปรุง', key: 'date', width: '140px' },
                    { header: 'ผู้บันทึกรายการ', key: 'staff' },
                    {
                        header: 'จำนวนรายการ',
                        render: (item: any) => `${item.count} SKU`,
                        align: 'center',
                        className: 'font-black text-slate-700'
                    },
                    {
                        header: 'สถานะ',
                        render: (item: any) => (
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${item.status === 'U' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'
                                }`}>
                                {item.status === 'U' ? 'อัปเดตแล้ว' : 'รออัปเดต'}
                            </span>
                        ),
                        align: 'center'
                    }
                ]}
                headerActions={
                    <div className="flex flex-col md:flex-row items-center gap-4">
                        <div className="relative group w-full md:w-96">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={20} />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาเลขที่เอกสาร, พนักงาน..."
                                className="text-sm font-semibold w-full pl-12 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                            />
                        </div>
                    </div>
                }
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default PriceUpdateHistory;
