/**
 * ส่วนแสดงผลรายการสรุป (Summary View) สำหรับการจ่ายค้างของแถม
 * ประกอบด้วย Header, ข้อมูลสถิติ และ ตารางประวัติการจ่ายค้าง
 */
import React from 'react';
import { TbPlus, TbTruckDelivery, TbHistory, TbClipboardCheck, TbUser, TbFileText, TbCalendar } from 'react-icons/tb';
import { 
    PageHeader, 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard 
} from '../../../../../stock/components';

interface BacklogSummaryProps {
    onNew: () => void;           // ฟังก์ชันเมื่อกดสร้างรายการจ่ายค้างใหม่
    onEdit: (record: any) => void; // ฟังก์ชันเมื่อกดเลือกรายการมาแก้ไข
    records: any[];              // ข้อมูลรายการทั้งหมด
    search: string;               // ข้อความที่ค้นหา
    setSearch: (val: string) => void; // ฟังก์ชันอัปเดตการค้นหา
}

export const BacklogSummary: React.FC<BacklogSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch
}) => {
    return (
        <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
            <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
                
                {/* ส่วนหัวหน้าจอ (Header) พร้อมปุ่มสร้างใหม่ */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <PageHeader 
                        icon={TbTruckDelivery} 
                        title="บันทึกจ่ายค้างของแถม" 
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'จ่ายค้างของแถม', active: true }
                        ]} 
                    />
                    <button 
                        onClick={onNew}
                        className="flex items-center gap-3 px-8 py-3.5 bg-orange-600 text-white rounded-2xl font-bold text-sm hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                    >
                        <TbPlus size={22} /> บันทึกจ่ายค้างใหม่
                    </button>
                </div>

                {/* ส่วนสรุปสถิติ (Summary Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard 
                        icon={TbHistory} 
                        label="ค้างจ่ายสะสม" 
                        value="42" 
                        unit="รายการ" 
                        color="orange" 
                    />
                    <SummaryCard 
                        icon={TbClipboardCheck} 
                        label="จ่ายแล้ววันนี้" 
                        value="5" 
                        unit="รายการ" 
                        color="emerald" 
                    />
                    <SummaryCard 
                        icon={TbUser} 
                        label="ลูกค้าที่รอของ" 
                        value="18" 
                        unit="คน" 
                        color="blue" 
                    />
                </div>

                {/* ตารางแสดงรายการประวัติ (History Table) */}
                <DashboardMainTable 
                    title="รายการใบจ่ายค้างล่าสุด"
                    subtitle="Recent Backlog Distribution History"
                    icon={TbFileText}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.customer.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { 
                            header: 'เลขที่เอกสาร', 
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-orange-600 font-bold tracking-tight group-hover:underline">{item.docNo}</span>
                                    <div className="flex items-center gap-2 text-slate-400 text-[10px] mt-0.5">
                                        <TbCalendar size={12} />
                                        <span>{item.date}</span>
                                    </div>
                                </div>
                            ),
                            width: '180px'
                        },
                        { 
                            header: 'ข้อมูลลูกค้า / เลขตัวถัง', 
                            render: (item: any) => (
                                <div className="flex flex-col">
                                    <span className="text-slate-800 font-bold">{item.customer}</span>
                                    <span className="text-blue-500 text-xs font-bold tracking-tighter mt-0.5 uppercase">{item.chassis}</span>
                                </div>
                            )
                        },
                        { 
                            header: 'จำนวนรายการ', 
                            render: (item: any) => `${item.itemsCount} รายการ`,
                            align: 'right', 
                            className: 'font-bold text-slate-900' 
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-emerald-100 shadow-sm">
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
                                placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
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
