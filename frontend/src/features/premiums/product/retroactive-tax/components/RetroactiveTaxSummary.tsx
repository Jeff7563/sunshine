import React from 'react';
import { TbPlus, TbFileInvoice, TbHistory, TbTrendingUp, TbAlertTriangle } from 'react-icons/tb';
import { 
    PageHeader, 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard 
} from '@/features/premiums/components';

interface RetroactiveTaxSummaryProps {
    onNew: () => void;
    onEdit: (record: any) => void;
    records: any[];
    search: string;
    setSearch: (val: string) => void;
}

export const RetroactiveTaxSummary: React.FC<RetroactiveTaxSummaryProps> = ({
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
                        icon={TbFileInvoice} 
                        title="จัดการภาษีย้อนหลัง" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ภาษีย้อนหลัง', active: true }
                        ]} 
                    />
                    <button 
                        onClick={onNew}
                        className="flex items-center justify-center gap-3 px-8 py-2.5 bg-primary-500 text-white rounded-xl font-bold text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-200/50 active:scale-95 group"
                    >
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        สร้างรายการปรับปรุงใหม่
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard label="รายการปรับปรุงปีนี้" value="24" unit="รายการ" icon={TbFileInvoice} color="orange" />
                    <SummaryCard label="ยอดภาษีปรับปรุงรวม" value="฿12,450" unit="บาท" icon={TbTrendingUp} color="emerald" />
                    <SummaryCard label="รายการรออนุมัติ" value="3" unit="รายการ" icon={TbAlertTriangle} color="amber" />
                </div>

                <DashboardMainTable 
                    title="รายการปรับปรุงภาษีย้อนหลัง"
                    subtitle="RETROACTIVE TAX ADJUSTMENT HISTORY"
                    icon={TbHistory}
                    data={records.filter(r => 
                        r.docNo.toLowerCase().includes(search.toLowerCase()) || 
                        r.refDoc.toLowerCase().includes(search.toLowerCase())
                    )}
                    columns={[
                        { 
                            header: 'เลขที่เอกสาร', 
                            key: 'docNo', 
                            className: 'text-primary-600 font-black tracking-tight',
                            width: '180px'
                        },
                        { header: 'วันที่บันทึก', key: 'date', width: '140px' },
                        { header: 'อ้างอิงเอกสาร', key: 'refDoc', width: '160px' },
                        { header: 'เหตุผลการปรับปรุง', key: 'reason' },
                        { 
                            header: 'ยอดส่วนต่าง (บาท)', 
                            render: (item: any) => (
                                <span className={item.difference >= 0 ? 'text-primary-600' : 'text-rose-600'}>
                                    {item.difference >= 0 ? '+' : ''}{item.difference.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                            ), 
                            align: 'right', 
                            className: 'font-black' 
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                    item.status === 'อนุมัติแล้ว' 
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
                                placeholder="ค้นหาเลขที่เอกสาร, อ้างอิง..."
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
