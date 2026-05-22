import React from 'react';
import { TbDiscount, TbPlus, TbHistory, TbTarget, TbClock, TbCheck, TbAlertCircle } from 'react-icons/tb';
import { PromotionConfig } from '../types';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

import { 
    DashboardMainTable, 
    SearchBar, 
    SummaryCard,
    PremiumsPageHeader
} from '../../components';

interface PromotionHistoryProps {
    promotions: PromotionConfig[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onHistory: () => void;
    onSelect: (item: PromotionConfig) => void;
    getStatus: (start: string, end: string) => { label: string; color: string };
}

const PromotionHistory: React.FC<PromotionHistoryProps> = ({
    promotions,
    search,
    setSearch,
    onNew,
    onHistory,
    onSelect,
    getStatus
}) => {
    return (
        <div className="p-8 bg-white min-h-screen font-sans space-y-8">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                {/* Header Section */}
                <div className="px-4">
                    <PremiumsPageHeader 
                        icon={TbDiscount} 
                        title="Promotion Hub" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'โปรโมชันการขาย', active: true }
                        ]} 
                    >
                        <button 
                            onClick={onHistory}
                            className="flex-1 md:flex-none flex items-center justify-center gap-3 px-6 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm active:scale-95 group"
                        >
                            <TbHistory size={20} className="text-slate-400 group-hover:-rotate-12 transition-transform" /> ประวัติการใช้สิทธิ์
                        </button>
                        <button 
                            onClick={onNew}
                            className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group"
                        >
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            สร้างแคมเปญใหม่
                        </button>
                    </PremiumsPageHeader>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <SummaryCard label="แคมเปญทั้งหมด" value={promotions.length.toString()} unit="แคมเปญ" icon={TbTarget} color="blue" />
                    <SummaryCard label="กำลังใช้งาน" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'ใช้งานอยู่').length.toString()} unit="แคมเปญ" icon={TbCheck} color="emerald" />
                    <SummaryCard label="เร็วๆ นี้" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'เร็วๆ นี้').length.toString()} unit="แคมเปญ" icon={TbClock} color="amber" />
                    <SummaryCard label="หมดอายุ" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'หมดอายุ').length.toString()} unit="แคมเปญ" icon={TbAlertCircle} color="red" />
                </div>

                {/* Main Table */}
                <DashboardMainTable 
                    title="แคมเปญทั้งหมด"
                    subtitle="All Sales Promotions"
                    icon={TbTarget}
                    data={promotions.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { 
                            header: 'ชื่อแคมเปญ', 
                            key: 'name', 
                            className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                            width: '25%'
                        },
                        { 
                            header: 'ประเภท', 
                            render: (p: any) => (
                                <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${p.type === 'discount' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                    {p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                                </span>
                            ),
                            align: 'center',
                            width: '15%'
                        },
                        { 
                            header: 'เริ่ม - สิ้นสุด', 
                            render: (p: any) => `${p.startDate} - ${p.endDate}`,
                            align: 'center',
                            width: '20%'
                        },
                        { 
                            header: 'สาขา/กลุ่มเป้าหมาย', 
                            render: (p: any) => (
                                <div className="text-center">
                                    <BodyText className="text-xs font-bold text-slate-700 tracking-wide">{p.branch}</BodyText>
                                    <BodyText className="text-[10px] text-slate-400 font-medium tracking-wide mt-0.5">{p.customerGroup}</BodyText>
                                </div>
                            ),
                            align: 'center',
                            width: '20%'
                        },
                        { 
                            header: 'สถานะ', 
                            render: (p: any) => {
                                const status = getStatus(p.startDate, p.endDate);
                                let badgeColor = 'bg-slate-50 text-slate-500 border-slate-200';
                                if (status.label === 'ใช้งานอยู่') badgeColor = 'bg-emerald-50 text-emerald-600 border-emerald-100';
                                if (status.label === 'เร็วๆ นี้') badgeColor = 'bg-blue-50 text-blue-600 border-blue-100';
                                
                                return (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${badgeColor}`}>
                                        {status.label}
                                    </span>
                                );
                            },
                            align: 'center',
                            width: '20%'
                        }
                    ]}
                    headerActions={
                        <div className="relative w-full md:w-96">
                            <SearchBar 
                                value={search}
                                onChange={(val: string) => setSearch(val)}
                                placeholder="ค้นหาชื่อแคมเปญ..."
                            />
                        </div>
                    }
                    onRowClick={(r: any) => onSelect(r)}
                />
            </div>
        </div>
    );
};

export default PromotionHistory;
