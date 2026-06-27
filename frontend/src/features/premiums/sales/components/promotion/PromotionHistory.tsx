import React from 'react';
import { TbDiscount, TbPlus, TbHistory, TbTarget, TbClock, TbCheck, TbAlertCircle } from 'react-icons/tb';
import { PromotionConfig } from '../../types';

import {
    DashboardMainTable,
    SearchBar,
    SummaryCard,
    FeatureCard,
    PageHeader,
    ScrollToTop,
    BodyText
} from '@/features/premiums/components';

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
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbDiscount}
                        title="Promotion Hub"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'โปรโมชันการขาย', active: true }
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                <div className="flex gap-4 max-w-2xl">
                    <div className="flex-1">
                        <FeatureCard 
                            variant="accent"
                            icon={TbPlus}
                            title="สร้างแคมเปญใหม่"
                            description="ลงทะเบียนโปรโมชันการขายใหม่เข้าสู่ระบบ"
                            onClick={onNew}
                        />
                    </div>
                    <div className="flex-1">
                        <FeatureCard 
                            variant="default"
                            icon={TbHistory}
                            title="ประวัติการใช้งาน"
                            description="ดูรายงานการใช้สิทธิ์โปรโมชัน"
                            onClick={onHistory}
                        />
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <SummaryCard label="แคมเปญทั้งหมด" value={promotions.length.toString()} unit="แคมเปญ" icon={TbTarget} color="blue" />
                    <SummaryCard label="กำลังใช้งาน" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'ใช้งานอยู่').length.toString()} unit="แคมเปญ" icon={TbCheck} color="emerald" />
                    <SummaryCard label="เร็วๆ นี้" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'เร็วๆ นี้').length.toString()} unit="แคมเปญ" icon={TbClock} color="amber" />
                    <SummaryCard label="หมดอายุ" value={promotions.filter(p => getStatus(p.startDate, p.endDate).label === 'หมดอายุ').length.toString()} unit="แคมเปญ" icon={TbAlertCircle} color="red" />
                </div>

                {/* Main Table */}
                <div className="bg-white rounded-[2.5rem] border border-zinc-200 shadow-sm overflow-hidden">
                    <DashboardMainTable
                        title="แคมเปญทั้งหมด"
                        subtitle="All Sales Promotions"
                        icon={TbTarget}
                        data={promotions.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))}
                        headerActions={
                            <SearchBar
                                value={search}
                                onChange={(val: string) => setSearch(val)}
                                placeholder="ค้นหาชื่อแคมเปญ..."
                                width="w-64"
                            />
                        }
                        columns={[
                            {
                                header: 'ชื่อแคมเปญ',
                                key: 'name',
                                className: 'text-primary-600 font-black tracking-tight group-hover:underline',
                                width: '25%'
                            },
                            {
                                header: 'ประเภท',
                                render: (p: any) => (
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest ${p.type === 'discount' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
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
                                        <BodyText className="text-xs font-medium text-slate-700 tracking-wide">{p.branch}</BodyText>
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
                                    if (status.label === 'ใช้งานอยู่') badgeColor = 'bg-primary-50 text-primary-600 border-primary-100';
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
                        onRowClick={(r: any) => onSelect(r)}
                    />
                </div>
            </div>
            <ScrollToTop />
        </div>
    );
};

export default PromotionHistory;
