/**
 * ส่วนแสดงผลรายการสรุป (Summary View) สำหรับการส่งคืนผู้จำหน่าย
 * ประกอบด้วย Header, ข้อมูลสถิติ (Summary Cards) และ ตารางประวัติ (Main Table)
 */
import React from 'react';
import { TbPlus, TbTruckReturn, TbClock, TbTrendingUp } from 'react-icons/tb';
import { 
    PageHeader, 
    DashboardMainTable, 
    ScrollToTop, 
    SearchBar, 
    SummaryCard
} from '../../../../../stock/components';

interface ReturnVendorSummaryProps {
    onNew: () => void;           // ฟังก์ชันเมื่อกดสร้างรายการใหม่
    onEdit: (record: any) => void; // ฟังก์ชันเมื่อกดเลือกรายการมาแก้ไข
    records: any[];              // ข้อมูลรายการทั้งหมด
    search: string;               // ข้อความที่ค้นหา
    setSearch: (val: string) => void; // ฟังก์ชันอัปเดตการค้นหา
}

export const ReturnVendorSummary: React.FC<ReturnVendorSummaryProps> = ({
    onNew,
    onEdit,
    records,
    search,
    setSearch
}) => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans space-y-8 animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                
                {/* ส่วนหัวหน้าจอ (Header) พร้อมปุ่มสร้างใหม่ */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <PageHeader 
                        icon={TbTruckReturn} 
                        title="ส่งคืนสินค้าผู้จำหน่าย" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ส่งคืนผู้จำหน่าย', active: true }
                        ]} 
                    />
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <button 
                            onClick={onNew}
                            className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-2.5 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 active:scale-95 group"
                        >
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            บันทึกส่งคืนใหม่
                        </button>
                    </div>
                </div>

                {/* ส่วนสรุปข้อมูลสถิติ (Summary Cards) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SummaryCard label="รายการส่งคืนปีนี้" value="42" unit="รายการ" icon={TbTruckReturn} color="orange" />
                    <SummaryCard label="มูลค่าส่งคืนสะสม" value="฿245,600" unit="บาท" icon={TbTrendingUp} color="emerald" />
                    <SummaryCard label="รายการรอตรวจสอบ" value="5" unit="รายการ" icon={TbClock} color="amber" />
                </div>

                {/* ตารางแสดงรายการประวัติ (History Table) */}
                <DashboardMainTable 
                    title="รายการส่งคืนผู้จำหน่ายล่าสุด"
                    subtitle="RECENT RETURN TO VENDOR HISTORY"
                    icon={TbTruckReturn}
                    data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.vendor.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { 
                            header: 'เลขที่ใบส่งคืน', 
                            key: 'docNo', 
                            className: 'text-orange-600 font-black tracking-tight group-hover:underline',
                            width: '180px'
                        },
                        { header: 'วันที่ส่งคืน', key: 'date', width: '140px' },
                        { header: 'ชื่อผู้จำหน่าย', key: 'vendor' },
                        { 
                            header: 'ยอดเงินรวม', 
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
                                onChange={(val: string) => setSearch(val)}
                                placeholder="ค้นหาเลขที่ใบส่งคืน, ผู้จำหน่าย..."
                            />
                        </div>
                    }
                    onRowClick={(r: any) => onEdit(r)} // คลิกที่แถวเพื่อเข้าสู่หน้าแก้ไข
                />
            </div>
            <ScrollToTop />
        </div>
    );
};
