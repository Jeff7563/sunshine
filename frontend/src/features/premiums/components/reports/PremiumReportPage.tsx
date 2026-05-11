/**
 * หน้า "แม่แบบรายงานสินค้าพรีเมียม" (Premium Report Template Page)
 * ทำหน้าที่เป็นโครงสร้างหลัก (Template) สำหรับการแสดงผลรายงานต่างๆ ในระบบพรีเมียม
 * คุณสมบัติหลัก:
 * 1. รองรับการแสดงผลรายงานหลายประเภท (Stock Balance, Non-moving, Sales, Audit Trail)
 * 2. ระบบกรองข้อมูล (Dynamic Filtering) ตามสาขา, คลังสินค้า, ช่วงวันที่ และรหัสสินค้า
 * 3. ระบบแสดงผลตารางข้อมูลแบบไดนามิก (Dynamic Table Rendering) ที่ปรับเปลี่ยนตามประเภทรายงาน
 * 4. ฟังก์ชันส่งออกข้อมูล (Export) เป็นไฟล์ Excel และ PDF
 * 5. ระบบ Audit Trail ติดตามความเคลื่อนไหวและการแก้ไขข้อมูลโดยผู้ใช้
 */
import { useMemo, useState } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbFilter, 
    TbFileText, 
    TbLockOpen, 
    TbEdit, 
    TbTrash, 
    TbPlus,
    TbFileDescription,
    TbBox,
    TbCalendar,
    TbChevronDown
} from 'react-icons/tb';
import { FaFilePdf, FaFileExcel } from 'react-icons/fa';

interface ReportPageProps {
    title: string;
    description: string;
    type?: 'general' | 'sales' | 'non-moving' | 'receive' | 'transfer' | 'stock-balance';
}

// --- Interface สำหรับข้อมูลรายการในรายงาน (Audit Trail / Report Items) ---
interface AuditRecord {
    id: number;
    date: string;
    operator: string;
    action: 'add' | 'edit' | 'delete' | 'transfer' | 'sale';
    target: string;      // รหัสสินค้า หรือ เป้าหมายของรายการ
    details: string;     // รายละเอียดเพิ่มเติม
    location: string;    // คลังสินค้า หรือ สาขา
    amount?: number;     // จำนวน (ถ้ามี)
    lastActive?: string; // วันที่เคลื่อนไหวล่าสุด (สำหรับ Non-moving report)
    daysIdle?: number;   // จำนวนวันที่ไม่มีการเคลื่อนไหว
}

const PremiumReportPage = ({ title, description, type = 'general' }: ReportPageProps) => {
    const [search, setSearch] = useState('');

    // Mock audit data adjusted based on type
    const mockAuditData: AuditRecord[] = useMemo(() => {
        if (type === 'stock-balance') {
            return [
                { id: 301, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00001', details: 'แบตเตอรี่สำรองไฟ', location: '01', amount: 13, daysIdle: 0 },
                { id: 302, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00002', details: 'สายแลน', location: '01', amount: 2, daysIdle: 0 },
                { id: 303, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00003', details: 'หัวแลน', location: '01', amount: 0, daysIdle: 0 },
                { id: 304, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00003/A', details: 'ตัวต่อหัวแลน', location: '01', amount: 0, daysIdle: 0 },
                { id: 305, date: '2024-04-24', operator: '-', action: 'add', target: 'IT00004', details: 'หมึกสีดำ EPSON T664', location: '01', amount: 3, daysIdle: 0 },
            ];
        }
        if (type === 'non-moving') {
            return [
                { id: 101, date: '-', operator: '-', action: 'edit', target: 'GF-0010', details: 'หมวกกันน็อก (เก่า)', location: 'คลังของแถม', lastActive: '2024-02-15', daysIdle: 69 },
                { id: 102, date: '-', operator: '-', action: 'edit', target: 'SP-3301', details: 'หัวเทียนรุ่นเก่า', location: 'คลังอะไหล่', lastActive: '2024-03-01', daysIdle: 54 },
                { id: 103, date: '-', operator: '-', action: 'edit', target: 'GF-2204', details: 'เสื้อแจ็คเก็ตลายพราง', location: 'คลังหลัก', lastActive: '2024-03-10', daysIdle: 45 },
                { id: 104, date: '-', operator: '-', action: 'edit', target: 'SP-1102', details: 'ไส้กรองอากาศ (แท้)', location: 'คลังอะไหล่', lastActive: '2024-03-20', daysIdle: 35 },
                { id: 105, date: '-', operator: '-', action: 'edit', target: 'GF-9901', details: 'พวงกุญแจที่ระลึก', location: 'คลังหน้าร้าน', lastActive: '2024-04-10', daysIdle: 14 },
            ];
        }
        if (type === 'sales') {
            return [
                { id: 201, date: '2024-04-24 11:30', operator: 'รุ่งนภา แจ่มใส', action: 'sale', target: 'GF-0001', details: 'ขายพร้อมรถรุ่น Wave 110i #INV-8820', location: 'คลังสินค้าหลัก', amount: -1 },
                { id: 202, date: '2024-04-24 10:45', operator: 'วิภาวี สุขใจ', action: 'sale', target: 'GF-0002', details: 'ขายพร้อมรถรุ่น Scoopy i #INV-8821', location: 'คลังหน้าร้าน', amount: -2 },
                { id: 203, date: '2024-04-23 16:20', operator: 'สมชาย สายลม', action: 'sale', target: 'GF-0005', details: 'ขายหน้าร้าน (เงินสด) #CSH-1102', location: 'คลังของแถม', amount: -1 },
                { id: 204, date: '2024-04-23 14:15', operator: 'สมชาย สายลม', action: 'sale', target: 'SP-1201', details: 'เบิกขายอะไหล่บริการ #SV-4401', location: 'คลังอะไหล่', amount: -4 },
            ];
        }
        return [
            { id: 1, date: '2024-04-24 10:15', operator: 'สมชาย สายลม', action: 'add', target: 'GF-0001', details: 'เพิ่มสต๊อกสินค้าใหม่จากใบรับ #IN-9901', location: 'คลังหลัก', amount: 50 },
            { id: 2, date: '2024-04-24 09:30', operator: 'วิภาวี สุขใจ', action: 'edit', target: 'SP-1201', details: 'แก้ไขราคาต่อหน่วย จาก 400 เป็น 420', location: 'คลังอะไหล่' },
            { id: 3, date: '2024-04-23 15:45', operator: 'ธวัชชัย แข็งแรง', action: 'transfer', target: 'GF-0002', details: 'โอนย้ายไปสาขาเชียงใหม่ #TR-4420', location: 'คลังของแถม', amount: 20 },
            { id: 4, date: '2024-04-23 11:20', operator: 'รุ่งนภา แจ่มใส', action: 'edit', target: 'GF-0005', details: 'ปรับปรุงสต๊อก (ตรวจนับจริงขาด 2 รายการ)', location: 'คลังหน้าร้าน', amount: -2 },
            { id: 5, date: '2024-04-22 14:00', operator: 'ปิยะ พัฒนา', action: 'delete', target: 'SP-2240', details: 'ลบรายการสินค้าที่ยกเลิกการผลิต', location: 'คลังพักสินค้า' },
        ];
    }, [type]);

    /**
     * ฟังก์ชันสำหรับสร้าง Badge แสดงสถานะการทำรายการ (Add/Edit/Delete/etc.)
     * @param action - ประเภทการกระทำ
     */
    const getActionBadge = (action: AuditRecord['action']) => {
        const styles = {
            add: 'bg-orange-50 text-orange-600 border-orange-100',
            edit: 'bg-orange-100 text-orange-700 border-orange-200',
            delete: 'bg-rose-50 text-rose-600 border-rose-100',
            transfer: 'bg-orange-50 text-orange-600 border-orange-100',
            sale: 'bg-orange-600 text-white border-orange-600'
        };
        const icons = {
            add: <TbPlus size={14} />,
            edit: <TbEdit size={14} />,
            delete: <TbTrash size={14} />,
            transfer: <TbFileText size={14} />,
            sale: <TbBox size={14} />
        };
        const labels = {
            add: 'เพิ่มข้อมูล',
            edit: 'แก้ไข',
            delete: 'ลบ',
            transfer: 'โอนย้าย',
            sale: 'ขายออก'
        };
        return (
            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-sm font-semibold ${styles[action]}`}>
                {icons[action]} {labels[action]}
            </span>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* --- ส่วนหัวของหน้า (Header Section) --- */}
            <section className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="p-5 bg-orange-50 rounded-[24px] text-orange-600 shadow-sm border border-orange-100/50">
                            <TbFileAnalytics size={36} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                            <p className="mt-1 text-sm font-semibold text-gray-400">{description}</p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4">
                        {/* แสดงสิทธิ์การเข้าถึง (Access Level) */}
                        <div className="flex items-center gap-4 px-6 py-4 bg-[#f0fff4] rounded-2xl border border-[#dcfce7] shadow-sm shadow-emerald-500/5">
                            <div className="p-2 bg-white rounded-xl shadow-sm text-emerald-600">
                                <TbLockOpen size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-emerald-500">สิทธิ์การเข้าถึง</p>
                                <p className="text-base font-semibold text-emerald-700 mt-0.5">ผู้จัดการ / แอดมิน</p>
                            </div>
                        </div>

                        {/* ปุ่ม Export ข้อมูล (Actions) */}
                        <div className="flex gap-3">
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#107c41] text-white rounded-2xl text-base font-semibold hover:bg-[#0d6b38] transition-all active:scale-95 shadow-lg shadow-emerald-700/20">
                                <FaFileExcel size={20} className="group-hover:rotate-12 transition-transform" />
                                Excel
                            </button>
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#e11d48] text-white rounded-2xl text-base font-semibold hover:bg-[#be123c] transition-all active:scale-95 shadow-lg shadow-rose-700/20">
                                <FaFilePdf size={20} className="group-hover:rotate-12 transition-transform" />
                                PDF
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- ส่วนตัวกรองข้อมูล (Filter Section) --- */}
            <section className="rounded-[32px] border border-gray-50 bg-white/50 p-4 shadow-sm backdrop-blur-sm">
                {type === 'stock-balance' ? (
                    <div className="space-y-6 p-4">
                        {/* ตารางกรองข้อมูลสำหรับรายงานสต็อก */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">สาขา</label>
                                <input type="text" placeholder="ระบุรหัสสาขา..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">กลุ่มสินค้า</label>
                                <input type="text" placeholder="ระบุกลุ่มสินค้า..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">ข้อมูล ณ เดือน / ปี</label>
                                <div className="flex gap-3">
                                    <input type="number" placeholder="MM" className="w-1/3 px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 text-center outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                                    <input type="number" placeholder="YYYY" className="w-2/3 px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 text-center outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">สถานที่เก็บ</label>
                                <input type="text" placeholder="ระบุสถานที่เก็บ..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">จากรหัสสินค้า</label>
                                <input type="text" placeholder="เริ่มต้นที่รหัส..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">ถึงรหัสสินค้า</label>
                                <input type="text" placeholder="สิ้นสุดที่รหัส..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">ผู้จำหน่าย (Vendor)</label>
                                <input type="text" placeholder="ระบุรหัส Vendor..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-gray-500 ml-1">รุ่น / ยี่ห้อ</label>
                                <input type="text" placeholder="ระบุรุ่นหรือยี่ห้อ..." className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/80 focus:bg-white focus:ring-4 focus:ring-orange-500/5 focus:border-orange-500 outline-none text-base font-semibold text-gray-700 transition-all shadow-sm" />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-end justify-between gap-6 pt-6 border-t border-gray-100">
                            <div className="flex gap-10">
                                <div className="space-y-3">
                                    <p className="text-sm font-semibold text-gray-400 ml-1">ต้องการรายงานเฉพาะ</p>
                                    <div className="flex flex-wrap gap-5">
                                        {['ทั้งหมด', 'Stock > 0', 'Stock < 0', 'Stock = 0'].map(opt => (
                                            <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                                                <input type="radio" name="reportType" className="w-5 h-5 text-orange-600 border-gray-200 focus:ring-orange-500" />
                                                <span className="text-base font-semibold text-gray-500 group-hover:text-gray-900 transition-colors">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3 border-l border-gray-100 pl-10">
                                    <p className="text-sm font-semibold text-gray-400 ml-1">เรียงลำดับข้อมูลตาม</p>
                                    <div className="flex flex-wrap gap-5">
                                        {['รหัสสินค้า', 'กลุ่มสินค้า', 'ที่เก็บสินค้า'].map(opt => (
                                            <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                                                <input type="radio" name="sortBy" className="w-5 h-5 text-orange-600 border-gray-200 focus:ring-orange-500" />
                                                <span className="text-base font-semibold text-gray-500 group-hover:text-gray-900 transition-colors">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button className="flex items-center justify-center gap-4 px-12 py-5 bg-[#1e293b] text-white rounded-[24px] text-base font-semibold hover:bg-[#0f172a] transition-all shadow-xl shadow-slate-200 group active:scale-95">
                                <TbFilter size={22} className="group-hover:rotate-12 transition-transform" />
                                ประมวลผลรายงาน
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-wrap lg:flex-nowrap items-center gap-4 p-2">
                        {/* แถบค้นหาข้อมูลอย่างง่าย (Simple Search) */}
                        <div className="relative flex-[2]">
                            <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาชื่อรายการ, รหัส หรือผู้ทำรายการ..."
                                    className="w-full pl-14 pr-6 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-500/5 transition-all outline-none text-base font-semibold text-gray-700 shadow-sm"
                                />
                        </div>

                        {/* เลือกช่วงวันที่ (Date Range Picker) */}
                        <div className="flex items-center gap-2 flex-1 min-w-[320px]">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="วว/ดด/ปปปป"
                                    className="w-full pl-6 pr-12 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 text-center text-base font-semibold text-gray-700 outline-none"
                                />
                                <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                            </div>
                            <span className="text-gray-300 text-sm font-semibold">TO</span>
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    placeholder="วว/ดด/ปปปป"
                                    className="w-full pl-6 pr-12 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 text-center text-base font-semibold text-gray-700 outline-none"
                                />
                                <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                            </div>
                        </div>

                        {/* เลือกคลังสินค้า (Warehouse Selection) */}
                        <div className="relative flex-1">
                            <select className="w-full px-8 py-4.5 rounded-[22px] border border-gray-100 bg-gray-50/50 focus:bg-white outline-none text-base font-semibold text-gray-600 appearance-none cursor-pointer shadow-sm">
                                <option value="">ทั้งหมด (คลัง/สาขา)</option>
                                <option value="main">คลังสินค้าหลัก</option>
                                <option value="gift">คลังของแถม</option>
                                <option value="spare">คลังอะไหล่</option>
                            </select>
                            <TbBox className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={20} />
                        </div>

                        {/* ปุ่มกดประมวลผล (Submit Button) */}
                        <button className="flex items-center justify-center gap-4 px-10 py-4.5 bg-[#1e293b] text-white rounded-[22px] text-base font-semibold hover:bg-[#0f172a] transition-all shadow-xl shadow-slate-200 group active:scale-95">
                            <TbFilter size={22} className="group-hover:rotate-12 transition-transform" />
                            ประมวลผลรายงาน
                        </button>
                    </div>
                )}
            </section>

            {/* --- ส่วนแสดงตารางข้อมูล (Table Section) --- */}
            <section className="rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                    <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                        <div className="p-2 bg-white rounded-xl shadow-sm">
                            <TbFileDescription size={24} className="text-primary-600" />
                        </div>
                        {type === 'non-moving' ? 'รายการสินค้าที่ไม่มีการเคลื่อนไหว (Aging Report)' : 
                         type === 'stock-balance' ? 'รายการสินค้าคงเหลือแยกตามคลัง (Stock Balance)' :
                         'รายละเอียดประวัติการทำรายการ (Audit Trail)'}
                    </h3>
                    <span className="px-5 py-2 bg-orange-50 text-orange-700 rounded-2xl text-sm font-semibold border border-orange-100">
                        {mockAuditData.length} รายการพบ
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/30 text-gray-400">
                            <tr>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                    {type === 'non-moving' || type === 'stock-balance' ? 'รหัสสินค้า (SKU)' : 'วัน-เวลา'}
                                </th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                    {type === 'non-moving' || type === 'stock-balance' ? 'ชื่อรายการ' : 'ผู้จัดการ / ผู้แก้ไข'}
                                </th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">ประเภท</th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                    {type === 'non-moving' ? 'การเคลื่อนไหวล่าสุด' : 
                                     type === 'stock-balance' ? 'รุ่น / กลุ่ม' :
                                     'เป้าหมาย (SKU)'}
                                </th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                    {type === 'non-moving' ? 'คลังที่เก็บอยู่' : 
                                     type === 'stock-balance' ? 'หน่วยนับ' :
                                     'รายละเอียดการเปลี่ยนแปลง'}
                                </th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">
                                    {type === 'non-moving' ? 'จำนวนวันที่นิ่ง (Idle)' : 
                                     type === 'stock-balance' ? 'ยอดคงเหลือ (Balance)' :
                                     'จำนวน'}
                                </th>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">
                                    {type === 'sales' ? 'ขายออกจากคลัง' : 
                                     type === 'stock-balance' ? 'รหัสสาขา' :
                                     'คลัง'}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {mockAuditData.map((record) => (
                                <tr key={record.id} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                    <td className="px-8 py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600 transition-colors">
                                        {type === 'non-moving' || type === 'stock-balance' ? <span className="text-orange-600 font-semibold">{record.target}</span> : record.date}
                                    </td>
                                    <td className="px-8 py-7">
                                        {type === 'non-moving' || type === 'stock-balance' ? (
                                            <span className="text-base font-semibold text-gray-700 leading-tight">{record.details}</span>
                                        ) : (
                                            <div className="flex items-center gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 font-semibold group-hover:bg-orange-600 group-hover:text-white transition-all shadow-sm">
                                                    {record.operator.charAt(0)}
                                                </div>
                                                <span className="text-base font-semibold text-gray-700 group-hover:text-orange-700 transition-colors">{record.operator}</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-8 py-7 text-center">
                                        <div className="flex justify-center">
                                            {getActionBadge(record.action)}
                                        </div>
                                    </td>
                                    <td className="px-8 py-7 font-semibold text-orange-600 text-base">
                                        {type === 'non-moving' ? record.lastActive : 
                                         type === 'stock-balance' ? (record.id % 2 === 0 ? 'DP / เครื่องสำรองไฟ' : 'DP / -') :
                                         record.target}
                                    </td>
                                    <td className="px-8 py-7 text-sm font-semibold text-gray-500 leading-relaxed max-w-xs">
                                        {type === 'non-moving' ? record.location : 
                                         type === 'stock-balance' ? (record.id % 2 === 0 ? 'กล่อง' : 'ก้อน') :
                                         record.details}
                                    </td>
                                    <td className="px-8 py-7 text-right">
                                        {type === 'non-moving' ? (
                                            <span className={`text-xl font-bold ${record.daysIdle! >= 30 ? 'text-rose-500' : 'text-amber-500'}`}>
                                                {record.daysIdle} วัน
                                            </span>
                                        ) : (
                                            record.amount !== undefined ? (
                                                <span className={`text-xl font-bold ${record.amount > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                    {record.amount > 0 ? `+${record.amount}` : record.amount}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300 font-semibold">-</span>
                                            )
                                        )}
                                    </td>
                                    <td className="px-8 py-7 text-center">
                                        <span className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold ${type === 'sales' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-gray-100 text-gray-500 border border-gray-200/50'}`}>
                                            {record.location}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                    <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                        {type === 'non-moving' ? 'ดูสินค้าที่ไม่เคลื่อนไหวเพิ่มเติม' : 'ดูข้อมูลเพิ่มเติมทั้งหมด (LOAD MORE)'}
                        <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                    </button>
                </div>
            </section>
        </div>
    );
};

export default PremiumReportPage;
