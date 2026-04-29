/**
 * หน้า "รายงานการรับสินค้า" (Goods Receiving Report)
 * ทำหน้าที่:
 * 1. ตรวสอบรายการรับเข้าสินค้าพรีเมียม/อะไหล่ จากเจ้าหนี้ (Vendors) ทั้งหมด
 * 2. กรองข้อมูลตามวันที่รับ, เลขที่ใบส่งของ, หรือชื่อผู้จัดจำหน่าย
 * 3. สรุปยอดเงินรวมของการรับสินค้าในแต่ละช่วงเวลา
 */
import { useState } from 'react';
import { 
    TbSearch, 
    TbScreenShare, 
    TbFolder, 
    TbCalendar, 
    TbBuilding, 
    TbTruck, 
    TbTable,
    TbFilter,
    TbUser,
    TbReceipt,
    TbLock,
    TbChevronDown
} from 'react-icons/tb';
import { FaFileExcel, FaFilePdf } from 'react-icons/fa';

const ReceivingReport = () => {

    // --- State สำหรับเก็บค่าตัวกรองข้อมูล (Filter States) ---
    const [filters, setFilters] = useState({
        fromDate: '2024-04-01',    // วันที่เริ่มต้น
        toDate: '2024-04-25',      // วันที่สิ้นสุด
        branch: '',                // สาขา/คลัง
        vendor: '',                // ผู้จำหน่าย
        productGroup: '',          // กลุ่มสินค้า
        invoiceNo: '',             // เลขที่ใบส่งของ
        receiveType: 'all',        // ประเภทการรับ (ทั้งหมด/ซื้อ/โอน/อื่นๆ)
    });

    // State สำหรับควบคุมการแสดงผลผลลัพธ์
    const [showResult, setShowResult] = useState(false);

    /**
     * Component ย่อยสำหรับ Input กรอกข้อมูลตัวกรอง
     * @param label - ชื่อหัวข้อ input
     * @param value - ค่าข้อมูล
     * @param onChange - function จัดการการเปลี่ยนแปลงค่า
     * @param placeholder - ข้อความแนะนำในช่องกรอก
     * @param icon - ไอคอนที่แสดงท้ายช่องกรอก
     */
    const InputField = ({ label, value, onChange, placeholder, icon: Icon = TbFolder }: any) => (
        <div className="space-y-1.5 flex-1">
            <label className="text-[11px] font-black text-gray-400 uppercase tracking-wider ml-1">
                {label}
            </label>
            <div className="relative group">
                <input 
                    type="text" 
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full pl-4 pr-10 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
                />
                <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all">
                    <Icon size={18} />
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-6 py-6 animate-in fade-in duration-500">
            {/* --- ส่วนหัวของหน้า (Header Section) --- */}
            <section className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm mb-8">
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="p-5 bg-orange-50 rounded-[24px] text-orange-600 shadow-sm border border-orange-100/50">
                            <TbReceipt size={36} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-800 tracking-tight">รายงานการรับสินค้า</h2>
                            <p className="mt-1 text-sm text-gray-400 font-bold uppercase tracking-wider">Goods Receiving Analysis</p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4">
                        {/* แสดงสิทธิ์การเข้าถึง (Access Level) */}
                        <div className="flex items-center gap-4 px-6 py-4 bg-[#f0fff4] rounded-2xl border border-[#dcfce7] shadow-sm">
                            <div className="p-2 bg-white rounded-xl shadow-sm text-emerald-600">
                                <TbLock size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] leading-none">สิทธิ์การเข้าถึง</p>
                                <p className="text-sm font-black text-emerald-700 mt-1.5">ผู้จัดการ / แอดมิน</p>
                            </div>
                        </div>

                        {/* ปุ่ม Action (Actions) */}
                        <div className="flex gap-3">
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#107c41] text-white rounded-2xl font-black text-base hover:bg-[#0d6b38] transition-all active:scale-95 shadow-lg shadow-emerald-700/20">
                                <FaFileExcel size={20} className="group-hover:rotate-12 transition-transform" />
                                Excel
                            </button>
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#e11d48] text-white rounded-2xl font-black text-base hover:bg-[#be123c] transition-all active:scale-95 shadow-lg shadow-rose-700/20">
                                <FaFilePdf size={20} className="group-hover:rotate-12 transition-transform" />
                                PDF
                            </button>
                            <button 
                                onClick={() => setShowResult(true)}
                                className="flex items-center gap-3 px-8 py-4 bg-gray-900 text-white rounded-2xl font-black text-base hover:bg-black transition-all shadow-xl shadow-gray-200 active:scale-95 group"
                            >
                                <TbScreenShare size={22} className="group-hover:scale-110 transition-transform" />
                                ประมวลผล
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white rounded-[40px] border border-gray-100 p-10 shadow-sm">
                        <div className="flex items-center gap-4 mb-10">
                            <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl shadow-inner">
                                <TbFilter size={20} />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-gray-800">เงื่อนไขการตรวจสอบข้อมูล</h2>
                                <p className="text-xs font-bold text-gray-400 mt-0.5">RECEIVING PARAMETERS</p>
                            </div>
                        </div>

                        {/* เลือกช่วงวันที่ (Date Range Selection) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 p-8 rounded-[32px] bg-gray-50/50 border border-gray-100">
                            <div className="space-y-3">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ตั้งแต่วันที่รับ</label>
                                <div className="relative group">
                                    <input 
                                        type="date" 
                                        value={filters.fromDate}
                                        onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                        className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-black text-gray-700 shadow-sm focus:border-orange-500 outline-none transition-all"
                                    />
                                    <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-orange-500 transition-colors" size={20} />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ถึงวันที่รับ</label>
                                <div className="relative group">
                                    <input 
                                        type="date" 
                                        value={filters.toDate}
                                        onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                        className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-sm font-black text-gray-700 shadow-sm focus:border-orange-500 outline-none transition-all"
                                    />
                                    <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-orange-500 transition-colors" size={20} />
                                </div>
                            </div>
                        </div>

                        {/* ข้อมูลการค้นหาอื่นๆ: ผู้จำหน่าย, ใบส่งของ, สาขา */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                            <InputField 
                                label="ผู้จำหน่าย (Vendor)" 
                                value={filters.vendor} 
                                icon={TbTruck}
                                onChange={(v: string) => setFilters({...filters, vendor: v})} 
                                placeholder="รหัสผู้จำหน่าย..."
                            />
                            <InputField 
                                label="เลขที่ใบส่งของ" 
                                value={filters.invoiceNo} 
                                icon={TbSearch}
                                onChange={(v: string) => setFilters({...filters, invoiceNo: v})} 
                                placeholder="ค้นหาเลขที่ใบส่งของ..."
                            />
                            <InputField 
                                label="กลุ่มสินค้า" 
                                value={filters.productGroup} 
                                onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                                placeholder="เลือกกลุ่ม..."
                            />
                            <InputField 
                                label="สาขา/คลัง" 
                                value={filters.branch} 
                                icon={TbBuilding}
                                onChange={(v: string) => setFilters({...filters, branch: v})} 
                                placeholder="รหัสคลังรับสินค้า..."
                            />
                        </div>
                    </div>
                </div>
                {/* --- ส่วนขวา: ตัวเลือกประเภทการรับ (Receive Type Selection) --- */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <TbFilter className="text-blue-500" />
                            <h2 className="text-base font-black text-gray-800">ตัวกรองเพิ่มเติม</h2>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ประเภทการรับเข้า (Type)</p>
                                <div className="flex flex-col gap-2">
                                    {[
                                        { id: 'all', label: 'ทั้งหมด' },
                                        { id: 'purchase', label: 'รับจากการซื้อ' },
                                        { id: 'transfer', label: 'รับจากการโอน' },
                                        { id: 'other', label: 'รับอื่นๆ' },
                                    ].map((opt) => (
                                        <button 
                                            key={opt.id}
                                            onClick={() => setFilters({...filters, receiveType: opt.id})}
                                            className={`px-4 py-3 rounded-2xl text-sm font-bold transition-all border text-left ${filters.receiveType === opt.id ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-blue-200'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* ข้อมูลเจ้าหน้าที่ผู้ทำรายการ */}
                        <div className="mt-12 p-6 rounded-3xl bg-emerald-50/50 border border-emerald-100">
                            <div className="flex items-center gap-3 mb-3">
                                <TbUser className="text-emerald-500" />
                                <span className="text-xs font-black text-emerald-700 uppercase">เจ้าหน้าที่ผู้เรียกรายงาน</span>
                            </div>
                            <p className="text-sm font-bold text-emerald-800">
                                แอดมินระบบ (Administrator)
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- ส่วนแสดงตารางข้อมูล (Results Table Section) --- */}
            {showResult && (
                <section className="mt-8 rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
                    <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                        <h3 className="text-xl font-black text-gray-800 flex items-center gap-4">
                            <div className="p-2.5 bg-white rounded-xl shadow-sm">
                                <TbTable size={24} className="text-orange-600" />
                            </div>
                            รายละเอียดการรับสินค้า (Goods Receiving Details)
                        </h3>
                        <div className="flex items-center gap-4">
                            <div className="px-5 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-xs font-black uppercase tracking-wider border border-emerald-100">
                                มูลค่ารับรวม: 84,200.00 บาท
                            </div>
                            <span className="px-5 py-2 bg-orange-50 text-orange-700 rounded-2xl text-xs font-black uppercase tracking-wider border border-orange-100">
                                พบ 4 รายการรับเข้า
                            </span>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/30 text-gray-400">
                                <tr>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100">วันที่รับ</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100">เลขที่ใบรับ / Invoice</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100">ผู้ส่งมอบ / Vendor</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-center">ประเภท</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-right">จำนวนรายการ</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-right">ยอดเงินรวม</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {[
                                    { date: '2024-04-20', id: 'RCV-001', inv: 'INV-44201', vendor: 'INDEX THAILAND CO., LTD.', type: 'ซื้อสินค้า', count: 12, total: 24500, status: 'สำเร็จ' },
                                    { date: '2024-04-21', id: 'RCV-002', inv: 'TR-101', vendor: 'สาขาสำนักงานใหญ่', type: 'รับโอน', count: 5, total: 0, status: 'สำเร็จ' },
                                    { date: '2024-04-22', id: 'RCV-003', inv: 'INV-44205', vendor: 'HONDA ACCESS CO., LTD.', type: 'ซื้อสินค้า', count: 45, total: 52000, status: 'สำเร็จ' },
                                    { date: '2024-04-24', id: 'RCV-004', inv: 'INV-44210', vendor: 'BP CASTROL THAILAND', type: 'ซื้อสินค้า', count: 8, total: 7700, status: 'รอดำเนินการ' },
                                ].map((item, idx) => (
                                    <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                        <td className="px-8 py-7 text-sm font-bold text-gray-400 group-hover:text-gray-600">{item.date}</td>
                                        <td className="px-8 py-7">
                                            <div className="flex flex-col">
                                                <span className="text-base font-black text-orange-600 tracking-tight">{item.id}</span>
                                                <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">{item.inv}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7">
                                            <span className="text-base font-black text-gray-700 leading-tight">{item.vendor}</span>
                                        </td>
                                        <td className="px-8 py-7 text-center">
                                            <span className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest bg-gray-100 text-gray-500 border border-gray-200/50">
                                                {item.type}
                                            </span>
                                        </td>
                                        <td className="px-8 py-7 text-right text-lg font-black text-gray-800">{item.count}</td>
                                        <td className="px-8 py-7 text-right text-lg font-black text-orange-600">
                                            {item.total > 0 ? item.total.toLocaleString() : '-'}
                                        </td>
                                        <td className="px-8 py-7 text-center">
                                            <span className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest ${item.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-orange-50 text-orange-600 border border-orange-100'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                        <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-black text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                            ดูรายการรับสินค้าเพิ่มเติม (LOAD MORE)
                            <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                        </button>
                    </div>
                </section>
            )}

            {!showResult && (
                <div className="mt-8 bg-white rounded-[40px] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                    <div className="max-w-md mx-auto space-y-6">
                        <div className="w-24 h-24 bg-orange-50 rounded-[32px] flex items-center justify-center mx-auto text-orange-200 mb-4 animate-pulse">
                            <TbTable size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-gray-800 tracking-tight">พร้อมประมวลผลรายงาน</h3>
                        <p className="text-sm text-gray-400 font-bold leading-relaxed">กรุณาระบุเงื่อนไขวันที่และพารามิเตอร์ที่ต้องการตรวจสอบ จากนั้นกดปุ่ม "ประมวลผล" เพื่อเรียกดูข้อมูลในรูปแบบตาราง</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReceivingReport;
