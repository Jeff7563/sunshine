import React, { useState } from 'react';
import { TbArrowBackUp, TbDownload } from 'react-icons/tb';
import { DashboardMainTable, PageHeader } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';

interface ServiceReturnListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onExport: () => void;
    onRowClick: (record: any) => void;
}

const ServiceReturnList: React.FC<ServiceReturnListProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onExport,
    onRowClick
}) => {
    const [dateFilter, setDateFilter] = useState<any>({
        mode: 'range',
        from: '',
        to: ''
    });

    const filtered = records.filter(r => {
        const q = search.toLowerCase();
        const customer = (r.customerName || r.customer || '').toLowerCase();
        return r.docNo?.toLowerCase().includes(q) || customer.includes(q);
    });

    return (
        <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
                <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbArrowBackUp}
                        title="บันทึกใบรับคืนสินค้าจากศูนย์บริการ"
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'คืนสินค้าจากศูนย์', active: true },
                        ]}
                    />
                </div>

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbArrowBackUp}
                        title="บันทึกใบรับคืนสินค้า"
                        description="สร้างใบรับคืนสินค้าจากศูนย์บริการหรือศูนย์สี"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="รายการรับคืนสินค้าล่าสุด"
                    subtitle="RECENT SERVICE RETURN HISTORY"
                    icon={TbArrowBackUp}
                    data={filtered}
                    searchConfig={{
                        value: search,
                        onChange: (val) => setSearch(val),
                        placeholder: 'ค้นหาเลขที่ใบคืน, ชื่อลูกค้า...'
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
                            onClick={onExport}
                            className="flex items-center justify-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={18} /> Export
                        </button>
                    }
                    columns={[
                        {
                            header: 'เลขที่ใบรับคืน',
                            key: 'docNo',
                            className: 'text-primary-600 font-bold group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่คืน', key: 'date', width: '140px' },
                        {
                            header: 'ชื่อลูกค้า',
                            render: (item: any) => item.customerName || item.customer || '-',
                        },
                        {
                            header: 'ยอดรวม',
                            render: (item: any) => (item.total ?? 0).toLocaleString(),
                            align: 'right',
                            className: 'font-bold text-slate-900'
                        },
                        {
                            header: 'สถานะ',
                            render: (item: any) => (
                                <span className="px-4 py-1 rounded-full text-[10px] font-bold uppercase border bg-primary-50 text-primary-600 border-primary-100">
                                    {item.status || 'รอดำเนินการ'}
                                </span>
                            ),
                            align: 'center'
                        }
                    ]}
                    onRowClick={onRowClick}
                    isWhiteHeader={true}
                />
            </div>
        </div>
    );
};

export default ServiceReturnList;
