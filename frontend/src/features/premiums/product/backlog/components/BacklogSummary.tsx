import React from 'react';
import { TbTruckDelivery, TbDownload, TbFileText, TbCalendar } from 'react-icons/tb';

import { ScrollToTop } from '@/components/layout';
import { DashboardMainTable, StatusBadge } from '@/components/data-display';
import FeatureCard from '@/components/data-display/FeatureCard';
import { PremiumsPageHeader } from '@/features/premiums/components';

interface BacklogSummaryProps {
    onEdit: (record: any) => void;
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onCreate?: () => void;
    onNew?: () => void;
}

export const BacklogSummary: React.FC<BacklogSummaryProps> = ({
    onEdit,
    records,
    search,
    setSearch,
    onCreate,
    onNew
}) => {
    const handleNew = onCreate || onNew || (() => window.alert('บันทึกจ่ายค้างของแถม'));

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">

                {/* Header in white rounded box (matching receive UI) */}
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PremiumsPageHeader
                        icon={TbTruckDelivery}
                        title="บันทึกจ่ายค้างของแถม"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'บันทึกจ่ายค้างของแถม', active: true }
                        ]}
                        noIconBorder={true}
                    />
                </div>

                {/* FeatureCard standalone (matching receive UI) */}
                <div className="max-w-md">
                    <FeatureCard
                        variant="accent"
                        icon={TbTruckDelivery}
                        title="บันทึกจ่ายค้างของแถม"
                        description="บันทึกรายการจ่ายค้างจากผู้จำหน่าย"
                        onClick={handleNew}
                    />
                </div>

                {/* Main Table (matching receive UI) */}
                <DashboardMainTable
                    title="รายการใบจ่ายค้างล่าสุด"
                    subtitle="RECENT BACKLOG DISTRIBUTION HISTORY"
                    icon={TbFileText}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
                    }}
                    headerActions={
                        <button
                            onClick={() => window.alert('Export Excel')}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    isWhiteHeader={true}
                    columns={[
                        {
                            header: 'เลขที่เอกสาร',
                            key: 'docNo',
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-primary-600 font-bold tracking-tight group-hover:underline">{item.docNo}</span>
                                    <div className="flex items-center gap-2 text-gray-400 text-xs mt-0.5">
                                        <TbCalendar size={14} />
                                        <span>{item.date}</span>
                                    </div>
                                </div>
                            ),
                            width: '180px'
                        },
                        {
                            header: 'ข้อมูลลูกค้า / เลขตัวถัง',
                            key: 'customer',
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-gray-800 font-bold text-sm">{item.customer}</span>
                                    <span className="text-blue-500 text-xs font-bold tracking-tighter mt-0.5 uppercase">{item.chassis}</span>
                                </div>
                            )
                        },
                        {
                            header: 'จำนวนรายการ',
                            key: 'itemsCount',
                            render: (item: any) => `${item.itemsCount} รายการ`,
                            align: 'right',
                            className: 'font-bold text-gray-900 text-sm'
                        },
                        {
                            header: 'สถานะ',
                            key: 'status',
                            render: (item: any) => (
                                <StatusBadge status={item.status === 'จ่ายแล้ว' ? 'completed' : 'pending'} label={item.status} />
                            ),
                            align: 'center'
                        }
                    ]}
                    onRowClick={(r: any) => onEdit(r)}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
