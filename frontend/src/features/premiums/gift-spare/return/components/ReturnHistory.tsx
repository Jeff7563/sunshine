import React from 'react';
import { TbArrowBackUp, TbPlus, TbClock, TbTag, TbRefresh } from 'react-icons/tb';
import { PageHeader, DashboardMainTable, SearchBar, SummaryCard } from '../../../../stock/components';

interface ReturnRecord {
    id: number;
    docNo: string;
    date: string;
    time: string;
    itemCode: string;
    itemName: string;
    invoiceNo: string;
    returnQty: number;
    amount: number;
    status: string;
    customerName?: string;
}

interface ReturnHistoryProps {
    records: ReturnRecord[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onRowClick: (record: ReturnRecord) => void;
}

const ReturnHistory: React.FC<ReturnHistoryProps> = ({
    records,
    search,
    setSearch,
    onNew,
    onRowClick
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Section Standard V4 */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                <PageHeader 
                    icon={TbArrowBackUp} 
                    title="บันทึกรับคืน / เปลี่ยนสินค้า" 
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'คืน/เปลี่ยนสินค้า', active: true }
                    ]} 
                />
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                        onClick={onNew}
                        className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95 group"
                    >
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        สร้างใบรับคืนใหม่
                    </button>
                </div>
            </div>

            {/* Statistics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <SummaryCard label="รับคืนทั้งหมด" value="24" unit="รายการ" icon={TbArrowBackUp} color="orange" />
                <SummaryCard label="มูลค่ารับคืนเดือนนี้" value="฿12,450" unit="บาท" icon={TbTag} color="indigo" />
                <SummaryCard label="รอดำเนินการ" value="3" unit="รายการ" icon={TbClock} color="amber" />
                <SummaryCard label="สถิติการเปลี่ยน" value="15%" unit="เปอร์เซ็นต์" icon={TbRefresh} color="emerald" />
            </div>

            {/* History Table Standard V4 */}
            <DashboardMainTable 
                title="รายการรับคืนและเปลี่ยนสินค้าล่าสุด"
                subtitle="Recent Returns & Exchange Records"
                icon={TbArrowBackUp}
                data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.itemCode.toLowerCase().includes(search.toLowerCase()))}
                columns={[
                    { 
                        header: 'เลขที่เอกสาร', 
                        key: 'docNo', 
                        className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                        width: '180px'
                    },
                    { 
                        header: 'วันที่และเวลา', 
                        render: (r) => (
                            <div className="flex flex-col">
                                <span className="font-bold">{r.date}</span>
                                <span className="text-[10px] text-slate-400 font-black">{r.time}</span>
                            </div>
                        ),
                        align: 'center',
                        width: '160px'
                    },
                    { 
                        header: 'รหัส / รายการสินค้า', 
                        render: (r) => (
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-700">{r.itemCode}</span>
                                <span className="text-xs text-slate-400 font-semibold">{r.itemName}</span>
                            </div>
                        )
                    },
                    { 
                        header: 'ใบกำกับภาษี', 
                        render: (r) => (
                            <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-black border border-blue-100">
                                {r.invoiceNo}
                            </span>
                        ),
                        align: 'center'
                    },
                    { 
                        header: 'มูลค่ารวม', 
                        render: (r) => r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 }), 
                        align: 'right', 
                        className: 'font-black text-slate-900' 
                    },
                    { 
                        header: 'สถานะ', 
                        render: (r) => (
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                r.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                            }`}>
                                {r.status}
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
                            placeholder="ค้นหาเลขที่เอกสาร, รหัสสินค้า..."
                        />
                    </div>
                }
                onRowClick={onRowClick}
            />
        </div>
    );
};

export default ReturnHistory;
