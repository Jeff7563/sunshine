import React from 'react';
import { TbTruckDelivery, TbHistory, TbClipboardCheck, TbUser, TbFileText, TbCalendar } from 'react-icons/tb';

import { ScrollToTop } from '@/components/layout';
import { SummaryCard, FeatureCard, DashboardMainTable, StatusBadge } from '@/components/data-display';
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
        <div className="p-8 bg-[#f8fafc] min-h-screen font-sans space-y-8">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                {/* ส่วนหัวหน้าจอ (Header) */}
                <PremiumsPageHeader 
                    icon={TbTruckDelivery} 
                    title="บันทึกจ่ายค้างของแถม" 
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'บันทึกจ่ายค้างของแถม', active: true }
                    ]} 
                />

                {/* ส่วนสร้างรายการใหม่ (FeatureCard) และ สรุปสถิติ */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <div className="md:col-span-1">
                        <FeatureCard 
                            variant="accent"
                            icon={TbTruckDelivery}
                            title="บันทึกจ่ายค้างของแถม"
                            description="บันทึกรายการจ่ายค้างจากผู้จำหน่าย"
                            onClick={handleNew}
                        />
                    </div>
                    
                    <div className="md:col-span-4 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <SummaryCard
                            icon={TbHistory}
                            label="ค้างจ่ายสะสม"
                            value={42}
                            unit="รายการ"
                            color="orange"
                            isActive={true}
                        />
                        <SummaryCard
                            icon={TbClipboardCheck}
                            label="จ่ายแล้ววันนี้"
                            value={5}
                            unit="รายการ"
                            color="emerald"
                            isActive={false}
                        />
                        <SummaryCard
                            icon={TbUser}
                            label="ลูกค้าที่รอของ"
                            value={18}
                            unit="คน"
                            color="blue"
                            isActive={false}
                        />
                    </div>
                </div>

                {/* ตารางแสดงรายการจ่ายค้างล่าสุด */}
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

