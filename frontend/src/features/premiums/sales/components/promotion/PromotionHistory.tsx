import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbDiscount, TbPlus, TbHistory } from 'react-icons/tb';
import { PromotionConfig } from '@/regionAPI/pr/pr_sales/types';
import { DashboardMainTable, PremiumsPageHeader, BodyText } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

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
    const navigate = useNavigate();
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PremiumsPageHeader
                        icon={TbDiscount}
                        title="โปรโมชันการขาย"
                        onBack={() => navigate('/premiums')}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม', onClick: () => navigate('/premiums') },
                            { label: 'โปรโมชันการขาย', active: true }
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbPlus}
                        title="สร้างแคมเปญใหม่"
                        description="ลงทะเบียนโปรโมชันการขายใหม่เข้าสู่ระบบ"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="แคมเปญทั้งหมด"
                    subtitle="ALL SALES PROMOTIONS"
                    icon={TbDiscount}
                    data={promotions.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: 'ค้นหาชื่อแคมเปญ...'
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
                            onClick={onHistory}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbHistory size={18} /> ประวัติการใช้งาน
                        </button>
                    }
                    columns={[
                        {
                            header: 'ชื่อแคมเปญ',
                            key: 'name',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '25%'
                        },
                        {
                            header: 'ประเภท',
                            render: (p: PromotionConfig) => (
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest ${p.type === 'discount' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                                    {p.type === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                                </span>
                            ),
                            align: 'center',
                            width: '15%'
                        },
                        {
                            header: 'เริ่ม - สิ้นสุด',
                            render: (p: PromotionConfig) => `${p.startDate} - ${p.endDate}`,
                            align: 'center',
                            width: '20%'
                        },
                        {
                            header: 'สาขา/กลุ่มเป้าหมาย',
                            render: (p: PromotionConfig) => (
                                <div className="text-center">
                                    <BodyText className="text-xs font-medium text-slate-700">{p.branch}</BodyText>
                                    <BodyText className="text-[10px] text-slate-400 font-medium mt-0.5">{p.customerGroup}</BodyText>
                                </div>
                            ),
                            align: 'center',
                            width: '20%'
                        },
                        {
                            header: 'สถานะ',
                            render: (p: PromotionConfig) => {
                                const status = getStatus(p.startDate, p.endDate);
                                let badgeColor = 'bg-slate-50 text-slate-500 border-slate-200';
                                if (status.label === 'ใช้งานอยู่') badgeColor = 'bg-primary-50 text-primary-600 border-primary-100';
                                if (status.label === 'เร็วๆ นี้') badgeColor = 'bg-blue-50 text-blue-600 border-blue-100';

                                return (
                                    <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${badgeColor}`}>
                                        {status.label}
                                    </span>
                                );
                            },
                            align: 'center',
                            width: '20%'
                        }
                    ]}
                    onRowClick={(r) => onSelect(r)}
                    isWhiteHeader={true}
                />
            </div>
        </div>
    );
};

export default PromotionHistory;
