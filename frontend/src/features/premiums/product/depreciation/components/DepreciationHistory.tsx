import React from 'react';
import { TbPlus, TbHistory, TbTrendingDown, TbFileText, TbCalendar } from 'react-icons/tb';
import { DashboardMainTable, SearchBar, SummaryCard, FeatureCard, PremiumsPageHeader } from '@/features/premiums/components';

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

export const DepreciationHistory: React.FC<DepreciationHistoryProps> = ({
    records,
    search,
    setSearch,
    onNewEntry,
    onRowClick
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <PremiumsPageHeader
                icon={TbTrendingDown}
                title="บันทึกตัดค่าเสื่อมสินค้า"
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตัดค่าเสื่อมสินค้า', active: true }
                ]}
            />

            {/* FeatureCard & Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <div className="md:col-span-1">
                    <FeatureCard 
                        variant="accent"
                        icon={TbPlus}
                        title="บันทึกตัดค่าเสื่อมใหม่"
                        description="ลงทะเบียนรายการปรับลดค่าเสื่อมสินค้าพรีเมียม"
                        onClick={onNewEntry}
                    />
                </div>
                
                <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6">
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
            </div>

            {/* History Table */}
            <DashboardMainTable
                title="รายการตัดค่าเสื่อมล่าสุด"
                subtitle="Recent Inventory Depreciation History"
                icon={TbFileText}
                data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()))}
                headerActions={
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        placeholder="ค้นหาเลขที่เอกสาร..."
                        width="w-64"
                    />
                }
                columns={[
                    {
                        header: 'เลขที่เอกสาร',
                        render: (item: any) => (
                            <div className="flex flex-col">
                                <span className="text-primary-600 font-black tracking-tight group-hover:underline">{item.docNo}</span>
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
                            <span className="px-4 py-1.5 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary-100 shadow-sm">
                                {item.status}
                            </span>
                        ),
                        align: 'center'
                    }
                ]}
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default DepreciationHistory;
