import React from 'react';
import { TbCurrencyDollar, TbPlus, TbHistory, TbTrendingUp, TbPackage } from 'react-icons/tb';
import { 
    DashboardMainTable, 
    ScrollToTop, 
    SummaryCard,
    PremiumsPageHeader,
    FeatureCard
} from '@/features/premiums/components';

interface PriceUpdateRecord {
    docNo: string;
    date: string;
    staff: string;
    count: number;
    status: 'U' | 'P';
}

interface PriceUpdateSummaryProps {
    onNew: () => void;
    onEdit: (record: PriceUpdateRecord) => void;
    records: PriceUpdateRecord[];
    search: string;
    setSearch: (val: string) => void;
}

export const PriceUpdateSummary: React.FC<PriceUpdateSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch
}) => {
    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-white min-h-screen font-sans space-y-8">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                
                {/* Header Section */}
                <PremiumsPageHeader 
                    icon={TbCurrencyDollar} 
                    title="ปรับปรุงราคาขาย" 
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ปรับปรุงราคาขาย', active: true }
                    ]} 
                />

                {/* Create New & Stats */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="md:col-span-1">
                        <FeatureCard 
                            variant="accent"
                            icon={TbPlus}
                            title="บันทึกราคาใหม่"
                            description="ลงทะเบียนราคาขายสินค้าพรีเมียมและอะไหล่แบบหลายระดับ"
                            onClick={onNew}
                        />
                    </div>
                    
                    <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard label="รออัปเดตราคา" value="3" unit="รายการ" icon={TbHistory} color="orange" />
                        <SummaryCard label="รายการราคาทั้งหมด" value="1,280" unit="SKU" icon={TbPackage} color="indigo" />
                        <SummaryCard label="การปรับเปลี่ยนล่าสุด" value="10:30" unit="วันนี้" icon={TbTrendingUp} color="emerald" />
                    </div>
                </div>

                {/* History Table */}
                <DashboardMainTable 
                    title="ประวัติการปรับปรุงราคาล่าสุด"
                    subtitle="Multi-Level Pricing History"
                    icon={TbHistory}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.staff.toLowerCase().includes(search.toLowerCase()))}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่เอกสาร, พนักงาน..."
                    }}
                    columns={[
                        { 
                            header: 'เลขที่เอกสาร', 
                            key: 'docNo', 
                            className: 'text-primary-600 font-semibold tracking-tight group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่ปรับปรุง', key: 'date', width: '140px' },
                        { header: 'ผู้บันทึกรายการ', key: 'staff' },
                        { 
                            header: 'จำนวนรายการ', 
                            render: (item: any) => `${item.count} SKU`,
                            align: 'center',
                            className: 'font-semibold text-slate-700'
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-widest border shadow-sm ${
                                    item.status === 'U' 
                                        ? 'bg-primary-50 text-primary-600 border-primary-100' 
                                        : 'bg-amber-50 text-amber-600 border-amber-100 animate-pulse'
                                }`}>
                                    {item.status === 'U' ? 'อัปเดตแล้ว' : 'รออัปเดต'}
                                </span>
                            ),
                            align: 'center'
                        }
                    ]}
                    onRowClick={onEdit} 
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
