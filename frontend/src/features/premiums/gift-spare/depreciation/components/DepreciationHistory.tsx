import React from 'react';
import { TbPlus, TbHistory, TbTrendingDown, TbFileText, TbCalendar } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, SearchBar, SummaryCard } from '@/features/stock/components';

interface DepreciationRecord {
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
    onNewEntry: () => void;
    onRowClick: (record: DepreciationRecord) => void;
}

const DepreciationHistory: React.FC<DepreciationHistoryProps> = ({
    records,
    search,
    setSearch,
    onNewEntry,
    onRowClick
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Standard V4 */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <PageHeader 
                    icon={TbTrendingDown} 
                    title="บันทึกตัดค่าเสื่อมสินค้า" 
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ตัดค่าเสื่อมสินค้า', active: true }
                    ]} 
                />
                <button 
                    onClick={onNewEntry}
                    className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                >
                    <TbPlus size={22} /> บันทึกตัดค่าเสื่อมใหม่
                </button>
            </div>

            {/* Stats Grid Standard V4 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard 
                    icon={TbHistory} 
                    label="ตัดเสื่อมเดือนนี้" 
                    value="12" 
                    unit="ครั้ง" 
                    color="orange" 
                />
                <SummaryCard 
                    icon={TbTrendingDown} 
                    label="มูลค่าที่ตัดเสื่อม" 
                    value="5,770" 
                    unit="บาท" 
                    color="red" 
                />
                <SummaryCard 
                    icon={TbFileText} 
                    label="รายการรอยืนยัน" 
                    value="2" 
                    unit="รายการ" 
                    color="blue" 
                />
            </div>

            {/* History Table Standard V4 */}
            <DashboardMainTable 
                title="รายการตัดค่าเสื่อมล่าสุด"
                subtitle="Recent Inventory Depreciation History"
                icon={TbFileText}
                data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()))}
                columns={[
                    { 
                        header: 'เลขที่เอกสาร', 
                        render: (item: any) => (
                            <div className="flex flex-col">
                                <span className="text-orange-600 font-black tracking-tight group-hover:underline">{item.docNo}</span>
                                <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                    <TbCalendar size={12} />
                                    <span>{item.date}</span>
                                </div>
                            </div>
                        ),
                        width: '180px'
                    },
                    { header: 'พนักงานบันทึก', key: 'staff', width: '140px' },
                    { header: 'คลัง / สาขา', key: 'branch', align: 'center', width: '120px' },
                    { 
                        header: 'จำนวนรายการ', 
                        render: (item: any) => `${item.itemsCount} รายการ`,
                        align: 'center',
                        width: '140px'
                    },
                    { 
                        header: 'มูลค่ารวมที่ลดลง', 
                        render: (item: any) => item.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
                        align: 'right',
                        className: 'font-black text-rose-600'
                    },
                    { 
                        header: 'สถานะ', 
                        render: (item: any) => (
                            <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
                                {item.status}
                            </span>
                        ),
                        align: 'center'
                    }
                ]}
                headerActions={
                    <div className="relative w-full md:w-96">
                        <SearchBar 
                            value={search}
                            onChange={setSearch}
                            placeholder="ค้นหาเลขที่เอกสาร..."
                        />
                    </div>
                }
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default DepreciationHistory;
