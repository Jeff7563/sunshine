/**
 * ส่วนแสดงผล: รายการประวัติการรับสินค้า (History List)
 * ทำหน้าที่แสดงตารางข้อมูลการรับสินค้าที่เคยบันทึกไว้ พร้อมระบบค้นหาและจัดการเบื้องต้น
 */
import React from 'react';
import { 
    TbTruckDelivery, TbPlus, TbDownload, TbFileText, TbEdit, TbX 
} from 'react-icons/tb';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar } from '../../../../stock/components';

interface ReceiveListProps {
    records: any[];
    search: string;
    setSearch: (val: string) => void;
    setView: (view: 'list' | 'entry') => void;
    onExport: () => void;
    onEdit: (record: any) => void;
    onDelete: (id: number, e: React.MouseEvent) => void;
    onBack?: () => void;
}

const ReceiveList: React.FC<ReceiveListProps> = ({ 
    records, search, setSearch, setView, onExport, onEdit, onDelete, onBack 
}) => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                {/* Header Section Standard V4 */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <PageHeader 
                        icon={TbTruckDelivery} 
                        title="บันทึกรับสินค้าเข้าสต็อก" 
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'รับสินค้าเข้าสต็อก', active: true }
                        ]} 
                        className="text-2xl font-bold"
                    />
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <button 
                            onClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 active:scale-95"
                        >
                            <TbPlus size={20} /> รับสินค้าใหม่
                        </button>
                        <button 
                            onClick={onExport} 
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            <TbDownload size={20} /> Export
                        </button>
                    </div>
                </div>

                {/* History Table Standard V4 */}
                <DashboardMainTable 
                    title="รายการประวัติการรับสินค้า"
                    subtitle="RECENT PREMIUMS RECEIVING HISTORY"
                    icon={TbFileText}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.supplier.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { 
                            header: 'เลขที่ใบรับ', 
                            key: 'docNo', 
                            className: 'text-orange-600 font-bold group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่รับ', key: 'receiveDate', width: '140px' },
                        { header: 'ผู้จำหน่าย', key: 'supplier' },
                        { 
                            header: 'ผู้บันทึก', 
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-slate-700">{item.recordedBy}</span>
                                    <span className="text-[10px] text-slate-400">{item.recordedAt}</span>
                                </div>
                            ),
                            width: '180px'
                        },
                        { header: 'จำนวน', key: 'qty', align: 'right', className: 'font-bold text-slate-900' },
                        { 
                            header: 'คลัง', 
                            render: (item: any) => (
                                <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-100 uppercase">
                                    {item.warehouse}
                                </span>
                            ),
                            align: 'center'
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase border ${item.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                    {item.status}
                                </span>
                            ),
                            align: 'center'
                        },
                        {
                            header: 'จัดการ',
                            render: (item: any) => (
                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                                        className="p-2 text-slate-300 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all"
                                        title="แก้ไขรายการ"
                                    >
                                        <TbEdit size={18} />
                                    </button>
                                    <button 
                                        onClick={(e) => onDelete(item.id, e)}
                                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                        title="ลบรายการ"
                                    >
                                        <TbX size={18} />
                                    </button>
                                </div>
                            ),
                            align: 'center',
                            width: '80px'
                        }
                    ]}
                    headerActions={
                        <div className="relative w-full md:w-96">
                            <SearchBar 
                                value={search}
                                onChange={(val) => setSearch(val)}
                                placeholder="ค้นหาเลขที่ใบรับ, ชื่อผู้จำหน่าย..."
                            />
                        </div>
                    }
                    onRowClick={(record) => onEdit(record)}
                />
            </div>
            <ScrollToTop />
        </div>
    );
};

export default ReceiveList;
