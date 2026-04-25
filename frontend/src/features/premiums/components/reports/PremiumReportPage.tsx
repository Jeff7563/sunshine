import { useState } from 'react';
import { 
    TbFileAnalytics, 
    TbDownload, 
    TbSearch, 
    TbFilter, 
    TbFileText, 
    TbUserCheck, 
    TbLockOpen, 
    TbEdit, 
    TbTrash, 
    TbPlus,
    TbFileDescription
} from 'react-icons/tb';
import { FaFilePdf, FaFileExcel } from 'react-icons/fa';

interface ReportPageProps {
    title: string;
    description: string;
    type?: 'general' | 'sales' | 'non-moving' | 'receive' | 'transfer' | 'stock-balance';
}

interface AuditRecord {
    id: number;
    date: string;
    operator: string;
    action: 'add' | 'edit' | 'delete' | 'transfer' | 'sale';
    target: string;
    details: string;
    location: string;
    amount?: number;
    lastActive?: string;
    daysIdle?: number;
}

const PremiumReportPage = ({ title, description, type = 'general' }: ReportPageProps) => {
    const [search, setSearch] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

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
            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-black uppercase tracking-wider ${styles[action]}`}>
                {icons[action]} {labels[action]}
            </span>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <section className="rounded-[24px] border border-gray-100 bg-white p-8 shadow-sm">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-orange-50 rounded-[20px] text-orange-600 shadow-inner">
                            <TbFileAnalytics size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">{title}</h2>
                            <p className="mt-1 text-sm text-gray-500 font-medium">{description}</p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-4">
                        <div className="flex items-center gap-3 px-6 py-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                            <TbLockOpen size={24} className="text-emerald-600" />
                            <div>
                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest leading-none">สิทธิ์การเข้าถึง</p>
                                <p className="text-sm font-black text-emerald-700 mt-1">ผู้จัดการ / แอดมิน</p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button className="flex items-center gap-3 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black text-base hover:bg-emerald-700 transition-all active:scale-95 shadow-xl shadow-emerald-100">
                                <FaFileExcel size={20} />
                                Excel
                            </button>
                            <button className="flex items-center gap-3 px-6 py-4 bg-rose-600 text-white rounded-2xl font-black text-base hover:bg-rose-700 transition-all active:scale-95 shadow-xl shadow-rose-100">
                                <FaFilePdf size={20} />
                                PDF
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Filter Section */}
            <section className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
                {type === 'stock-balance' ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">สาขา</label>
                                <input type="text" placeholder="ระบุรหัสสาขา..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">กลุ่มสินค้า</label>
                                <input type="text" placeholder="ระบุกลุ่มสินค้า..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">ณ เดือน</label>
                                <div className="flex gap-2">
                                    <input type="number" placeholder="MM" className="w-1/2 px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                                    <input type="number" placeholder="YYYY" className="w-1/2 px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">สถานที่เก็บ</label>
                                <input type="text" placeholder="ระบุสถานที่เก็บ..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">จากรหัสสินค้า</label>
                                <input type="text" placeholder="เริ่มต้น..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">ถึงรหัสสินค้า</label>
                                <input type="text" placeholder="สิ้นสุด..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">Vendor</label>
                                <input type="text" placeholder="ระบุรหัส Vendor..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase ml-1">รุ่น / ยี่ห้อ</label>
                                <input type="text" placeholder="ระบุรุ่น/ยี่ห้อ..." className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-gray-50/50 focus:bg-white outline-none font-bold text-gray-700" />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-end justify-between gap-6 pt-4 border-t border-gray-50">
                            <div className="flex gap-8">
                                <div className="space-y-3">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ต้องการรายงานเฉพาะ</p>
                                    <div className="flex flex-wrap gap-4">
                                        {['ทั้งหมด', 'Stock > 0', 'Stock < 0', 'Stock = 0'].map(opt => (
                                            <label key={opt} className="flex items-center gap-2 cursor-pointer group">
                                                <input type="radio" name="reportType" className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" />
                                                <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-3 border-l border-gray-100 pl-8">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เรียงลำดับข้อมูล</p>
                                    <div className="flex flex-wrap gap-4">
                                        {['รหัสสินค้า', 'กลุ่มสินค้า', 'ที่เก็บสินค้า'].map(opt => (
                                            <label key={opt} className="flex items-center gap-2 cursor-pointer group">
                                                <input type="radio" name="sortBy" className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500" />
                                                <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900">{opt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <button className="flex items-center justify-center gap-3 px-10 py-4 bg-orange-600 text-white rounded-2xl font-black text-base hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 group">
                                <TbFilter size={20} className="group-hover:rotate-12 transition-transform" />
                                ประมวลผลรายงาน
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="relative">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาชื่อรายการ, รหัส หรือผู้ทำรายการ..."
                                className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-orange-500 transition-all outline-none font-bold text-gray-700"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-primary-500 outline-none font-bold text-gray-700"
                            />
                            <span className="text-gray-400 font-black text-sm">TO</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-4 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-primary-500 outline-none font-bold text-gray-700"
                            />
                        </div>
                        <select className="px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-primary-500 outline-none font-bold text-gray-700 appearance-none">
                            <option value="">ทั้งหมด (คลัง/สาขา)</option>
                            <option value="main">คลังหลัก</option>
                            <option value="gift">คลังของแถม</option>
                            <option value="spare">คลังอะไหล่</option>
                        </select>
                        <button className="flex items-center justify-center gap-3 px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-base hover:bg-black transition-all shadow-xl shadow-gray-200 group">
                            <TbFilter size={20} className="group-hover:rotate-12 transition-transform" />
                            ประมวลผลรายงาน
                        </button>
                    </div>
                )}
            </section>

            {/* Table Section */}
            <section className="rounded-[40px] border border-gray-100 bg-white shadow-2xl overflow-hidden">
                <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                    <h3 className="text-lg font-black text-gray-800 flex items-center gap-3">
                        <TbFileDescription size={24} className="text-primary-600" />
                        {type === 'non-moving' ? 'รายการสินค้าที่ไม่มีการเคลื่อนไหว (Aging Report)' : 
                         type === 'stock-balance' ? 'รายการสินค้าคงเหลือแยกตามคลัง (Stock Balance)' :
                         'รายละเอียดประวัติการทำรายการ (Audit Trail)'}
                    </h3>
                    <span className="px-4 py-1.5 bg-primary-100 text-primary-700 rounded-full text-xs font-black uppercase">
                        {mockAuditData.length} รายการพบ
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 text-gray-400 border-b border-gray-100">
                            <tr>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">
                                    {type === 'non-moving' || type === 'stock-balance' ? 'รหัสสินค้า (SKU)' : 'วัน-เวลา'}
                                </th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">
                                    {type === 'non-moving' || type === 'stock-balance' ? 'ชื่อรายการ' : 'ผู้จัดการ / ผู้แก้ไข'}
                                </th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">ประเภท</th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">
                                    {type === 'non-moving' ? 'การเคลื่อนไหวล่าสุด' : 
                                     type === 'stock-balance' ? 'รุ่น / กลุ่ม' :
                                     'เป้าหมาย (SKU)'}
                                </th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">
                                    {type === 'non-moving' ? 'คลังที่เก็บอยู่' : 
                                     type === 'stock-balance' ? 'หน่วยนับ' :
                                     'รายละเอียดการเปลี่ยนแปลง'}
                                </th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px] text-right">
                                    {type === 'non-moving' ? 'จำนวนวันที่นิ่ง (Idle)' : 
                                     type === 'stock-balance' ? 'ยอดคงเหลือ (Balance)' :
                                     'จำนวน'}
                                </th>
                                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2px]">
                                    {type === 'sales' ? 'ขายออกจากคลัง' : 
                                     type === 'stock-balance' ? 'รหัสสาขา' :
                                     'คลัง'}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {mockAuditData.map((record) => (
                                <tr key={record.id} className="hover:bg-primary-50/30 transition-all group">
                                    <td className="px-8 py-6 text-sm font-bold text-gray-400 group-hover:text-gray-600">
                                        {type === 'non-moving' || type === 'stock-balance' ? <span className="text-primary-600 font-black">{record.target}</span> : record.date}
                                    </td>
                                    <td className="px-8 py-6">
                                        {type === 'non-moving' || type === 'stock-balance' ? (
                                            <span className="text-base font-black text-gray-700">{record.details}</span>
                                        ) : (
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 font-black group-hover:bg-primary-600 group-hover:text-white transition-all">
                                                    {record.operator.charAt(0)}
                                                </div>
                                                <span className="text-base font-black text-gray-700 group-hover:text-primary-700 transition-colors">{record.operator}</span>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-8 py-6">{getActionBadge(record.action)}</td>
                                    <td className="px-8 py-6 font-black text-primary-600">
                                        {type === 'non-moving' ? record.lastActive : 
                                         type === 'stock-balance' ? (record.id % 2 === 0 ? 'DP / เครื่องสำรองไฟ' : 'DP / -') :
                                         record.target}
                                    </td>
                                    <td className="px-8 py-6 text-sm font-bold text-gray-500 leading-relaxed max-w-xs">
                                        {type === 'non-moving' ? record.location : 
                                         type === 'stock-balance' ? (record.id % 2 === 0 ? 'กล่อง' : 'ก้อน') :
                                         record.details}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        {type === 'non-moving' ? (
                                            <span className={`text-xl font-black ${record.daysIdle! >= 30 ? 'text-rose-500' : 'text-amber-500'}`}>
                                                {record.daysIdle} วัน
                                            </span>
                                        ) : (
                                            record.amount !== undefined ? (
                                                <span className={`text-xl font-black ${record.amount > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                    {record.amount > 0 ? `+${record.amount}` : record.amount}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">-</span>
                                            )
                                        )}
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${type === 'sales' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                                            {record.location}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-8 border-t border-gray-50 bg-gray-50/20 text-center">
                    <button className="text-sm font-black text-primary-600 hover:text-primary-800 transition-colors uppercase tracking-[2px]">
                        {type === 'non-moving' ? 'ดูสินค้าที่ไม่เคลื่อนไหวเพิ่มเติม' : 'ดูข้อมูลเพิ่มเติมทั้งหมด (Load More)'}
                    </button>
                </div>
            </section>
        </div>
    );
};

export default PremiumReportPage;
