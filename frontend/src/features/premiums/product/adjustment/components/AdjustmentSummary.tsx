/**
 * ส่วนแสดงผลรายการสรุป (Summary View) สำหรับการปรับปรุงสต๊อก
 * ประกอบด้วย Header, ข้อมูลสถิติ และ ตารางรายการประวัติ
 */
import React from 'react';
import { TbAdjustments, TbPlus, TbHistory, TbTrendingUp, TbClock, TbSearch } from 'react-icons/tb';
import { 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard,
    PremiumsPageHeader
} from '@/features/premiums/components';

interface AdjustmentSummaryProps {
    onNew: () => void;           // ฟังก์ชันเมื่อกดสร้างใบปรับปรุงใหม่
    onEdit: (record: any) => void; // ฟังก์ชันเมื่อกดเลือกรายการมาแก้ไข
    records: any[];              // ข้อมูลรายการทั้งหมด
    search: string;               // ข้อความที่ค้นหา
    setSearch: (val: string) => void; // ฟังก์ชันอัปเดตการค้นหา
}

export const AdjustmentSummary: React.FC<AdjustmentSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch
}) => {
    return (
        <div className="p-8 bg-white min-h-screen font-sans space-y-8">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                {/* ส่วนหัวหน้าจอ (Header) พร้อมปุ่มสร้างใหม่ */}
                <PremiumsPageHeader 
                    icon={TbAdjustments} 
                    title="บันทึกปรับปรุงยอดสินค้า" 
                    onBack={() => window.history.back()}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ปรับปรุงสต๊อกสินค้า', active: true }
                    ]} 
                >
                    <button 
                        onClick={onNew}
                        className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-primary-600 text-white rounded-2xl font-bold text-sm hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 group"
                    >
                        <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        สร้างใบปรับปรุงใหม่
                    </button>
                </PremiumsPageHeader>

                {/* ส่วนสรุปสถิติการปรับปรุง (Summary Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <SummaryCard label="รายการปรับปรุงปีนี้" value="156" unit="รายการ" icon={TbHistory} color="orange" />
                    <SummaryCard label="ยอดรวมปรับเพิ่ม" value="฿24,500" unit="บาท" icon={TbTrendingUp} color="emerald" />
                    <SummaryCard label="ยอดรวมปรับลด" value="฿8,240" unit="บาท" icon={TbTrendingUp} color="red" />
                    <SummaryCard label="รอการอนุมัติ" value="2" unit="รายการ" icon={TbClock} color="amber" />
                </div>

                {/* ตารางแสดงประวัติการปรับปรุงสต๊อก */}
                <DashboardMainTable 
                    title="รายการใบปรับปรุงล่าสุด"
                    subtitle="Recent Stock Adjustment Records"
                    icon={TbAdjustments}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.reason.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { 
                            header: 'เลขที่เอกสาร', 
                            key: 'docNo', 
                            className: 'text-primary-600 font-semibold tracking-tight group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่', key: 'date', width: '140px' },
                        { header: 'พนักงาน', key: 'staff', width: '150px' },
                        { header: 'เหตุผลการปรับปรุง', key: 'reason' },
                        { 
                            header: 'มูลค่ารวม', 
                            render: (item: any) => item.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
                            align: 'right',
                            className: 'font-semibold text-slate-900'
                        },
                        { 
                            header: 'สถานะ', 
                            render: (item: any) => (
                                <span className="px-4 py-1.5 bg-primary-50 text-primary-600 rounded-full text-[10px] font-semibold uppercase tracking-widest border border-primary-100 shadow-sm">
                                    {item.status}
                                </span>
                            ),
                            align: 'center'
                        }
                    ]}
                    headerActions={
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-96">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" size={20} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร, เหตุผล..."
                                    className="text-sm font-semibold w-full pl-12 pr-4 py-2.5 rounded-xl border border-gray-800 bg-gray-900 text-white focus:bg-gray-800 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none shadow-sm transition-all"
                                />
                            </div>
                        </div>
                    }
                    onRowClick={(r: any) => onEdit(r)} // คลิกที่แถวเพื่อเข้าหน้าบันทึก (Entry)
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
