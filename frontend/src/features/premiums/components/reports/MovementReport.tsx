/**
 * หน้า "รายงานความเคลื่อนไหวสินค้า" (Inventory Movement Report Page)
 * ทำหน้าที่แสดงประวัติการรับ-จ่าย (In/Out) และความเคลื่อนไหวของสต๊อกสินค้าพรีเมียมในช่วงเวลาที่กำหนด
 * คุณสมบัติหลัก:
 * 1. ติดตามลำดับเหตุการณ์ (Stock Card / Audit Trail) เพื่อตรวจสอบที่มาของยอดคงเหลือ
 * 2. แสดงยอดคงเหลือยกมา (Beginning Balance) และยอดคงเหลือปลายงวด (Ending Balance)
 * 3. ระบบกรองข้อมูล (Dynamic Filtering) ตามช่วงวันที่, กลุ่มสินค้า และรหัสสาขา/คลัง
 * 4. รองรับการแสดงผลแยกตามประเภทราคา (Purchase Price / Cost Price)
 * 5. ฟังก์ชันส่งออกรายงาน (Export) เป็น Excel/PDF เพื่อใช้ในการตรวจสอบสต๊อกรายเดือน
 */
import { useState } from 'react';
import { 
    TbScreenShare, 
    TbCalendar, 
    TbArrowRight, 
    TbInfoCircle, 
    TbSettings, 
    TbTable,
    TbHistory,
    TbChevronDown,
    TbLock,
    TbFilter,
    TbFolder
} from 'react-icons/tb';
import { FaFileExcel, FaFilePdf } from 'react-icons/fa';

const MovementReport = () => {

    // --- State สำหรับเก็บค่าตัวกรองข้อมูล (Filter States) ---
    const [filters, setFilters] = useState({
        fromDate: '2024-04-01',    // วันที่เริ่มต้น
        toDate: '2024-04-25',      // วันที่สิ้นสุด
        productGroup: '',          // กลุ่มสินค้า
        branch: '',                // สาขา/คลัง
        fromPartNo: '',            // เริ่มต้นที่รหัสสินค้า
        toPartNo: '',              // ถึงรหัสสินค้า
    });

    // ตัวเลือกรูปแบบการแสดงผล (Reporting Options)
    const [option, setOption] = useState('payable');    // แสดงราคาที่ซื้อ หรือ ราคาทุน
    const [onlyMovement, setOnlyMovement] = useState(false); // แสดงเฉพาะรายการที่มีการเคลื่อนไหวจริงหรือไม่
    const [showResult, setShowResult] = useState(false); // ควบคุมการแสดงพื้นที่ผลลัพธ์

    // Helper for input groups with lookup icons
    const InputField = ({ label, value, onChange, placeholder, icon: Icon = TbFolder }: any) => (
        <div className="space-y-1.5 flex-1">
            <label className="text-sm font-semibold text-gray-500 ml-1">
                {label}
            </label>
            <div className="relative group">
                <input 
                    type="text" 
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full pl-4 pr-10 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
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
                            <TbHistory size={36} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">รายงานสต็อกการเคลื่อนไหว</h2>
                            <p className="mt-1 text-sm font-semibold text-gray-400">Stock Movement Analysis</p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4">
                        {/* แสดงสิทธิ์การเข้าถึง (Access Level) */}
                        <div className="flex items-center gap-4 px-6 py-4 bg-[#f0fff4] rounded-2xl border border-[#dcfce7] shadow-sm">
                            <div className="p-2 bg-white rounded-xl shadow-sm text-emerald-600">
                                <TbLock size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-emerald-500">สิทธิ์การเข้าถึง</p>
                                <p className="text-base font-semibold text-emerald-700 mt-0.5">ผู้จัดการ / แอดมิน</p>
                            </div>
                        </div>

                        {/* ปุ่ม Action (Actions) */}
                        <div className="flex gap-3">
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#107c41] text-white rounded-2xl text-base font-semibold hover:bg-[#0d6b38] transition-all active:scale-95 shadow-lg shadow-emerald-700/20">
                                <FaFileExcel size={20} className="group-hover:rotate-12 transition-transform" />
                                Excel
                            </button>
                            <button className="group flex items-center gap-3 px-8 py-4 bg-[#e11d48] text-white rounded-2xl text-base font-semibold hover:bg-[#be123c] transition-all active:scale-95 shadow-lg shadow-rose-700/20">
                                <FaFilePdf size={20} className="group-hover:rotate-12 transition-transform" />
                                PDF
                            </button>
                            <button 
                                onClick={() => setShowResult(true)}
                                className="flex items-center gap-3 px-8 py-4 bg-gray-900 text-white rounded-2xl text-base font-semibold hover:bg-black transition-all shadow-xl shadow-gray-200 active:scale-95 group"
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
                                <h2 className="text-xl font-semibold text-gray-800">เงื่อนไขการค้นหาข้อมูล</h2>
                                <p className="text-sm font-semibold text-gray-400 mt-0.5">SEARCH PARAMETERS</p>
                            </div>
                        </div>

                        {/* เลือกช่วงวันที่ตรวจสอบ (Date Range Selection) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 p-8 rounded-[32px] bg-gray-50/50 border border-gray-100">
                            <div className="space-y-3">
                                <label className="text-sm font-semibold text-gray-500 ml-1">ตั้งแต่วันที่</label>
                                <div className="relative group">
                                    <input 
                                        type="date" 
                                        value={filters.fromDate}
                                        onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                        className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-base font-semibold text-gray-700 shadow-sm focus:border-orange-500 outline-none transition-all"
                                    />
                                    <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-orange-500 transition-colors" size={20} />
                                </div>
                            </div>
                            <div className="space-y-3">
                                <label className="text-sm font-semibold text-gray-500 ml-1">ถึงวันที่</label>
                                <div className="relative group">
                                    <input 
                                        type="date" 
                                        value={filters.toDate}
                                        onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                        className="w-full px-6 py-4 bg-white border border-gray-100 rounded-2xl text-base font-semibold text-gray-700 shadow-sm focus:border-orange-500 outline-none transition-all"
                                    />
                                    <TbCalendar className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none group-hover:text-orange-500 transition-colors" size={20} />
                                </div>
                            </div>
                        </div>

                        {/* ข้อมูลขอบเขตการค้นหา: รหัสสินค้า, กลุ่มสินค้า, คลัง */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                            <InputField 
                                label="จากรหัสสินค้า" 
                                value={filters.fromPartNo} 
                                onChange={(v: string) => setFilters({...filters, fromPartNo: v})} 
                                placeholder="เริ่มต้นรหัส..."
                            />
                            <InputField 
                                label="ถึงรหัสสินค้า" 
                                value={filters.toPartNo} 
                                onChange={(v: string) => setFilters({...filters, toPartNo: v})} 
                                placeholder="สิ้นสุดรหัส..."
                            />
                            <InputField 
                                label="กลุ่มสินค้า" 
                                value={filters.productGroup} 
                                onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                                placeholder="เลือกกลุ่ม..."
                            />
                            <InputField 
                                label="คลัง/สาขา" 
                                value={filters.branch} 
                                onChange={(v: string) => setFilters({...filters, branch: v})} 
                                placeholder="รหัสคลัง/สาขา..."
                            />
                        </div>
                    </div>
                </div>

                {/* --- ส่วนขวา: รูปแบบการแสดงผลข้อมูล (Options Panel) --- */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <TbSettings className="text-emerald-500" />
                            <h2 className="text-base font-semibold text-gray-800">รูปแบบการแสดงผล</h2>
                        </div>
                        
                        <div className="space-y-6">
                            {/* เลือกประเภทราคาที่จะแสดงในรายงาน */}
                            <div className="space-y-3">
                                <p className="text-sm font-semibold text-gray-400">ประเภทรายงาน (Price Type)</p>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 'payable', label: 'แสดงราคาที่ซื้อ (Purchase Price)' },
                                        { id: 'receivable', label: 'แสดงราคาทุน (Cost Price)' },
                                    ].map((opt) => (
                                        <button 
                                            key={opt.id}
                                            onClick={() => setOption(opt.id)}
                                            className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all border ${option === opt.id ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-emerald-200'}`}
                                        >
                                            {opt.label}
                                            {option === opt.id && <TbArrowRight size={18} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* ตัวเลือกกรองเฉพาะที่มีการเคลื่อนไหว */}
                            <div className="pt-6 border-t border-gray-50">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${onlyMovement ? 'bg-primary-500 border-primary-500' : 'border-gray-200 group-hover:border-primary-300'}`}>
                                        <input 
                                            type="checkbox" 
                                            checked={onlyMovement}
                                            onChange={(e) => setOnlyMovement(e.target.checked)}
                                            className="hidden"
                                        />
                                        {onlyMovement && <TbChevronDown className="text-white" size={16} />}
                                    </div>
                                    <span className={`text-base font-semibold transition-colors ${onlyMovement ? 'text-gray-800' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                        รายงานเฉพาะที่มีการเคลื่อนไหว
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* กล่องข้อมูลแนะนำการใช้งาน */}
                        <div className="mt-12 p-5 rounded-2xl bg-blue-50/50 border border-blue-100 flex gap-4">
                            <TbInfoCircle className="text-blue-500 shrink-0" size={24} />
                            <p className="text-sm font-semibold text-blue-700 leading-relaxed">
                                รายงานนี้จะแสดงประวัติการรับเข้าและจ่ายออกของสินค้าแต่ละรายการ (Stock Card) พร้อมคำนวณยอดคงเหลือสะสมตามลำดับเวลา
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- ส่วนแสดงตารางข้อมูล (Results Table Section) --- */}
            {showResult && (
                <section className="mt-8 rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
                    <div className="p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                        <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                            <div className="p-2.5 bg-white rounded-xl shadow-sm">
                                <TbTable size={24} className="text-orange-600" />
                            </div>
                            รายละเอียดการเคลื่อนไหวสต็อก (Stock Movement Analysis)
                        </h3>
                        <div className="flex items-center gap-4">
                            <span className="px-5 py-2 bg-orange-50 text-orange-700 rounded-2xl text-sm font-semibold border border-orange-100">
                                4 รายการพบในรอบบัญชี
                            </span>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/30 text-gray-400">
                                <tr>
                                <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ลำดับ</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">วันที่ / เวลา</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">เลขที่เอกสาร</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ประเภท / รายละเอียด</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">รับเข้า (+)</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จ่ายออก (-)</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">ยอดคงเหลือ</th>
                                    <th className="px-8 py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ผู้บันทึก</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {[
                                    { date: '2024-04-01 09:30', doc: 'REC2404-001', type: 'RECEIVE', desc: 'รับสินค้าเข้าจากสำนักงานใหญ่', in: 100, out: 0, balance: 100, user: 'Admin' },
                                    { date: '2024-04-05 14:20', doc: 'ISS2404-012', type: 'ISSUE', desc: 'เบิกจ่ายเพื่อการส่งเสริมการขาย', in: 0, out: 20, balance: 80, user: 'Somchai' },
                                    { date: '2024-04-10 10:15', doc: 'TRA2404-005', type: 'TRANSFER', desc: 'โอนย้ายไปสาขาบางนา', in: 0, out: 10, balance: 70, user: 'Admin' },
                                    { date: '2024-04-15 16:45', doc: 'REC2404-015', type: 'RECEIVE', desc: 'คืนสินค้าจากการเบิกเกิน', in: 5, out: 0, balance: 75, user: 'Wichai' },
                                ].map((item, idx) => (
                                    <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                        <td className="px-8 py-7 text-sm font-semibold text-gray-400">{idx + 1}</td>
                                        <td className="px-8 py-7 text-sm font-semibold text-gray-700">{item.date}</td>
                                        <td className="px-8 py-7 text-sm font-semibold text-orange-600 tracking-tight">{item.doc}</td>
                                        <td className="px-8 py-7">
                                            <div className="flex flex-col">
                                                <span className={`text-sm font-semibold px-2 py-0.5 rounded-md w-fit mb-1 ${item.type === 'RECEIVE' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                    {item.type}
                                                </span>
                                                <span className="text-sm font-semibold text-gray-500">{item.desc}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7 text-right text-base font-semibold text-emerald-600">{item.in > 0 ? `+${item.in}` : '-'}</td>
                                        <td className="px-8 py-7 text-right text-base font-semibold text-rose-600">{item.out > 0 ? `-${item.out}` : '-'}</td>
                                        <td className="px-8 py-7 text-right text-xl font-bold text-gray-800">{item.balance}</td>
                                        <td className="px-8 py-7">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-400 group-hover:bg-orange-600 group-hover:text-white transition-all">
                                                    {item.user.charAt(0)}
                                                </div>
                                                <span className="text-sm font-semibold text-gray-600">{item.user}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                        <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                            ดูประวัติการเคลื่อนไหวเพิ่มเติม (LOAD MORE)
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
                        <h3 className="text-2xl font-bold text-gray-800">พร้อมประมวลผลข้อมูล</h3>
                        <p className="text-sm text-gray-400 font-semibold leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูประวัติการเคลื่อนไหวของสินค้า</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovementReport;
