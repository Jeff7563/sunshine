import React from 'react';
import { TbClipboardList, TbPlus, TbDownload } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, SearchBar } from '../../../../../stock/components';

interface WithdrawalHistoryProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onExport: () => void;
    onRowClick: (record: any) => void;
}

const WithdrawalHistory: React.FC<WithdrawalHistoryProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onExport,
    onRowClick
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Section Standard V4 */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <PageHeader 
                    icon={TbClipboardList} 
                    title="บันทึกใบเบิกสินค้า (Picking Slip)" 
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ใบเบิกสินค้า', active: true }
                    ]} 
                />
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                        onClick={onNew} 
                        className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                    >
                        <TbPlus size={20} /> เบิกสินค้าใหม่
                    </button>
                    <button 
                        onClick={onExport} 
                        className="p-3.5 bg-white border border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 rounded-2xl transition-all shadow-sm hover:shadow-emerald-50 active:scale-95"
                        title="Export History"
                    >
                        <TbDownload size={22} />
                    </button>
                </div>
            </div>

            {/* History Table Standard V4 */}
            <DashboardMainTable 
                title="รายการใบเบิกล่าสุด"
                subtitle="Recent Picking Slips History"
                icon={TbClipboardList}
                data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                columns={[
                    { 
                        header: 'เลขที่ใบเบิก', 
                        key: 'docNo', 
                        className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                        width: '180px'
                    },
                    { header: 'วันที่เบิก', key: 'date', width: '140px' },
                    { header: 'ชื่อลูกค้า', key: 'customer' },
                    { 
                        header: 'ยอดรวม', 
                        render: (item: any) => item.total.toLocaleString(), 
                        align: 'right', 
                        className: 'font-black text-slate-900' 
                    },
                    { 
                        header: 'สถานะ', 
                        render: (item: any) => (
                            <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
                                {item.status}
                            </span>
                        ),
                        align: 'center'
                    }
                ]}
                headerActions={
                    <div className="relative w-full md:w-96">
                        <SearchBar 
                            value={search}
                            onChange={(val) => setSearch(val)}
                            placeholder="ค้นหาเลขที่ใบเบิก, ชื่อลูกค้า..."
                        />
                    </div>
                }
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default WithdrawalHistory;
