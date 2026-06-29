import React, { useState } from 'react';
import { TbClipboardList, TbDownload } from 'react-icons/tb';
import { DashboardMainTable, PageHeader, ScrollToTop, FeatureCard } from '@/features/premiums/components';

interface PickingSlipListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (record: any) => void;
}

const PickingSlipList: React.FC<PickingSlipListProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbClipboardList}
                        title="บันทึกใบจ่ายสินค้าเข้าศูนย์บริการ (Picking Slip)"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ใบจ่ายสินค้าเข้าศูนย์', active: true },
                        ]}
                    />
                </div>

                {/* Action Buttons Section */}
                <div className="max-w-md">
                    <FeatureCard
                        icon={TbClipboardList}
                        title="บันทึกใบจ่ายสินค้าใหม่"
                        description="สร้างใบจ่ายสินค้า (Picking Slip) สำหรับศูนย์บริการหรือศูนย์สี"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                {/* History Table Standard V4 */}
                <DashboardMainTable
                    title="รายการใบจ่ายสินค้าล่าสุด"
                    subtitle="RECENT PICKING SLIP HISTORY"
                    icon={TbClipboardList}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        r.customerName?.toLowerCase().includes(search.toLowerCase())
                    )}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: "ค้นหาเลขที่ใบจ่ายสินค้า, ชื่อลูกค้า..."
                    }}
                    onAsk={() => window.alert('สอบถามข้อมูล')}
                    dateFilter={{
                        value: dateFilter,
                        onChange: (val) => setDateFilter(val),
                        label: 'กรองวันที่'
                    }}
                    headerActions={
                        <button
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่ใบจ่ายสินค้า',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่', key: 'date', width: '140px' },
                        { header: 'ชื่อลูกค้า', key: 'customerName' },
                        {
                            header: 'ยอดรวม',
                            render: (item: any) => item.total ? item.total.toLocaleString() : '0',
                            align: 'right',
                            className: 'font-bold text-slate-900'
                        },
                        {
                            header: 'สถานะ',
                            render: (item: any) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {item.status || 'สำเร็จ'}
                                </span>
                            ),
                            align: 'center'
                        }
                    ]}
                    onRowClick={onEdit}
                    isWhiteHeader={true}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default PickingSlipList;
