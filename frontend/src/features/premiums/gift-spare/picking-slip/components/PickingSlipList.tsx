
import React from 'react';
import { TbClipboardList, TbPlus, TbDownload, TbEdit, TbTrash, TbSearch } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, FeatureCard } from '@/features/premiums/components';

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
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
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

                <div className="max-w-md">
                    <FeatureCard
                        icon={TbClipboardList}
                        title="บันทึกใบจ่ายสินค้าใหม่"
                        description="สร้างใบจ่ายสินค้า (Picking Slip) สำหรับศูนย์บริการหรือศูนย์สี"
                        variant="accent"
                        onClick={onNew}
                    />
                </div>

                <DashboardMainTable
                    title="รายการใบจ่ายสินค้าล่าสุด"
                    subtitle="RECENT PICKING SLIP HISTORY"
                    icon={TbClipboardList}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        r.customerName?.toLowerCase().includes(search.toLowerCase())
                    )}
                    headerActions={
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-96">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary-500 transition-colors" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่ใบจ่ายสินค้า, ชื่อลูกค้า..."
                                    className="text-sm font-semibold w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none shadow-sm transition-all"
                                />
                            </div>

                            <div className="flex items-center bg-gray-900 rounded-xl p-1.5 border border-gray-800 shadow-inner shrink-0">
                                <button className="p-2 hover:bg-gray-800 hover:shadow-sm rounded-lg text-gray-400 hover:text-emerald-500 transition-all active:scale-90" title="Export Excel">
                                    <TbDownload size={20} />
                                </button>
                            </div>
                        </div>
                    }
                    columns={[
                        { header: 'เลขที่ใบจ่ายสินค้า', key: 'docNo', className: 'text-primary-600 font-bold', width: '180px' },
                        { header: 'วันที่', key: 'date', width: '140px' },
                        { header: 'ชื่อลูกค้า', key: 'customerName' },
                        { header: 'ศูนย์', key: 'centerLabel', width: '150px' },
                        {
                            header: 'จัดการ',
                            render: (item: any) => (
                                <div className="flex items-center gap-1">
                                    <button onClick={() => onEdit(item)} className="p-2 text-slate-300 hover:text-primary-500 rounded-lg transition-all" title="แก้ไขรายการ">
                                        <TbEdit size={18} />
                                    </button>
                                    <button className="p-2 text-slate-300 hover:text-rose-500 rounded-lg transition-all" title="ลบรายการ">
                                        <TbTrash size={18} />
                                    </button>
                                </div>
                            ),
                            align: 'center',
                            width: '80px',
                        },
                    ]}
                    onRowClick={onEdit}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default PickingSlipList;
