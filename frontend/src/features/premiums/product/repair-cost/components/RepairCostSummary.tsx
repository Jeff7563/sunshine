import React from 'react';
import { TbPlus, TbTools, TbHistory, TbTrendingUp, TbClock } from 'react-icons/tb';
import { 
    PageHeader, 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard 
} from '@/features/premiums/components';

interface RepairCostSummaryProps {
    onNew: () => void;
    onEdit: (record: any) => void;
    records: any[];
    search: string;
    setSearch: (val: string) => void;
}

export const RepairCostSummary: React.FC<RepairCostSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch
}) => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans space-y-8 animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <PageHeader 
                        icon={TbTools} 
                        title="ต้นทุนการซ่อมแซม" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ต้นทุนการซ่อมแซม', active: true }
                        ]} 
                    />
                    <button 
                        onClick={onNew}
                        className="flex items-center justify-center gap-3 px-8 py-2.5 bg-primary-500 text-white rounded-xl font-bold text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-200/50 active:scale-95 group"
                    >
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        บันทึกต้นทุนใหม่
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard label="รายการซ่อมทั้งหมด" value="128" unit="รายการ" icon={TbTools} color="orange" />
                    <SummaryCard label="มูลค่าซ่อมสะสม" value="฿85,400" unit="บาท" icon={TbTrendingUp} color="emerald" />
                    <SummaryCard label="รอดำเนินการ" value="12" unit="รายการ" icon={TbClock} color="amber" />
                </div>

                <DashboardMainTable 
                    title="ประวัติการบันทึกต้นทุนค่าซ่อม"
                    subtitle="RECENT REPAIR COST HISTORY"
                    icon={TbHistory}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        r.product.toLowerCase().includes(search.toLowerCase())
                    )}
                    columns={[
                        { 
                            header: 'เลขที่เอกสาร', 
                            key: 'docNo', 
                            className: 'text-primary-600 font-black tracking-tight',
                            width: '180px'
                        },
                        { header: 'วันที่บันทึก', key: 'date', width: '140px' },
                        { header: 'รายการสินค้า / สินทรัพย์', key: 'product' },
                        { header: 'ประเภทงานซ่อม', key: 'repairType', width: '200px' },
                        { 
                            header: 'ต้นทุน (บาท)', 
                            render: (item: any) => item.cost.toLocaleString(undefined, { minimumFractionDigits: 2 }), 
                            align: 'right', 
                            className: 'font-black text-slate-900' 
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                    item.status === 'เรียบร้อย' 
                                    ? 'bg-primary-50 text-primary-600 border-primary-100' 
                                    : 'bg-amber-50 text-amber-600 border-amber-100'
                                }`}>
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
                                onChange={(val: string) => setSearch(val)}
                                placeholder="ค้นหาเลขที่เอกสาร, สินค้า..."
                            />
                        </div>
                    }
                    onRowClick={(r: any) => onEdit(r)}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
