/**
 * หน้า "รายงานสินค้าคงเหลือ" (Inventory Balance Report)
 * ทำหน้าที่:
 * 1. แสดงยอดคงเหลือของสินค้าพรีเมียม/อะไหล่ ณ ปัจจุบัน แยกตามสาขาและคลังสินค้า
 * 2. ตรวจสอบมูลค่าสินค้าคงคลังรวม (Inventory Valuation)
 * 3. กรองข้อมูลตามรหัสสินค้า, กลุ่มสินค้า หรือระดับสต๊อก
 */
import { useState } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbScreenShare, 
    TbFolder, 
    TbCalendar, 
    TbChevronDown, 
    TbFilter, 
    TbLock,
    TbTable
} from 'react-icons/tb';
import { FaFileExcel, FaFilePdf } from 'react-icons/fa';

const InventoryBalanceReport = () => {

    // --- State สำหรับเก็บค่าตัวกรอง (Filter States) ---
    const [filters, setFilters] = useState({
        branch: '',             // รหัสสาขา
        productGroup: '',       // กลุ่มสินค้า
        month: '04',            // เดือนที่ตรวจสอบ
        year: '2024',           // ปีที่ตรวจสอบ
        fromPartNo: '',         // เริ่มต้นที่รหัสสินค้า
        toPartNo: '',           // ถึงรหัสสินค้า
        location: '',           // สถานที่เก็บ
        vendor: '',             // ผู้จำหน่าย
        priceLevel: '1',        // ระดับราคาที่ต้องการแสดง
        model: '',              // รุ่นสินค้า
        brand: '',              // ยี่ห้อสินค้า
        warehouse: ''           // รหัสคลังสินค้า
    });

    // --- ตัวเลือกการแสดงผลเพิ่มเติม (Reporting Options) ---
    const [reportOption, setReportOption] = useState('all');    // ตัวเลือกแสดงตามระดับสต๊อก (เช่น Stock > 0)
    const [sortOption, setSortOption] = useState('partno');    // รูปแบบการเรียงลำดับ
    const [flags, setFlags] = useState({
        excludeZero: true,      // ไม่รวมรายการที่ยอดเป็น 0
        noConsumables: false,   // ไม่รวมวัสดุสิ้นเปลือง
        noBookValue: false      // ไม่รวมมูลค่าทางบัญชี
    });

    const [showResult, setShowResult] = useState(false);

    // Helper for input groups with lookup icons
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
                            <TbFileAnalytics size={36} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-800 tracking-tight">รายงานสินค้าคงเหลือ</h2>
                            <p className="mt-1 text-sm text-gray-400 font-bold uppercase tracking-wider">Inventory Balance Analysis</p>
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
                                <p className="text-xs font-bold text-gray-400 mt-0.5">FILTER PARAMETERS</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                            <div className="flex gap-4">
                                <InputField 
                                    label="สาขา" 
                                    value={filters.branch} 
                                    onChange={(v: string) => setFilters({...filters, branch: v})} 
                                    placeholder="ค้นหาสาขา..."
                                />
                                <InputField 
                                    label="กลุ่มสินค้า" 
                                    value={filters.productGroup} 
                                    onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                                    placeholder="เลือกกลุ่ม..."
                                />
                            </div>

                            {/* ตัวเลือกเดือน/ปี (Month/Year Selection) */}
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ข้อมูล ณ เดือน / ปี</label>
                                <div className="flex gap-3">
                                    <div className="relative flex-[1.5]">
                                        <input 
                                            type="text" 
                                            value={filters.month}
                                            className="w-full px-5 py-3.5 bg-gray-50 border border-gray-100 rounded-[20px] text-sm font-black text-center text-gray-700 outline-none"
                                            readOnly
                                        />
                                        <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
                                    </div>
                                    <input 
                                        type="number" 
                                        value={filters.year}
                                        onChange={(e) => setFilters({...filters, year: e.target.value})}
                                        className="flex-1 px-5 py-3.5 bg-white border border-gray-100 rounded-[20px] text-sm font-black text-center text-gray-700 shadow-sm focus:border-orange-500 outline-none transition-all"
                                    />
                                    <button className="p-3.5 bg-white text-gray-300 rounded-[20px] hover:text-orange-600 transition-all border border-gray-100 shadow-sm active:scale-95">
                                        <TbLock size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* กรองตามช่วงรหัสสินค้า (Part Number Range) */}
                            <div className="flex gap-4">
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
                            </div>

                            <div className="flex gap-4">
                                <InputField 
                                    label="ยี่ห้อสินค้า" 
                                    value={filters.brand} 
                                    onChange={(v: string) => setFilters({...filters, brand: v})} 
                                    placeholder="ระบุยี่ห้อ..."
                                />
                                <div className="space-y-2 w-1/3">
                                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ระดับราคา</label>
                                    <div className="relative">
                                        <select 
                                            value={filters.priceLevel}
                                            onChange={(e) => setFilters({...filters, priceLevel: e.target.value})}
                                            className="w-full px-5 py-3.5 bg-white border border-gray-100 rounded-[20px] text-sm font-black text-gray-700 shadow-sm outline-none appearance-none cursor-pointer focus:border-orange-500 transition-all"
                                        >
                                            {[1,2,3,4].map(n => <option key={n} value={n}>ระดับ {n}</option>)}
                                        </select>
                                        <TbChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={16} />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <InputField 
                                    label="สถานที่เก็บ" 
                                    value={filters.location} 
                                    icon={TbSearch}
                                    onChange={(v: string) => setFilters({...filters, location: v})} 
                                    placeholder="รหัสคลัง/ที่เก็บ..."
                                />
                                <InputField 
                                    label="ผู้จำหน่าย (Vendor)" 
                                    value={filters.vendor} 
                                    onChange={(v: string) => setFilters({...filters, vendor: v})} 
                                    placeholder="รหัส Vendor..."
                                />
                            </div>

                            <InputField 
                                label="รุ่นสินค้า" 
                                value={filters.model} 
                                onChange={(v: string) => setFilters({...filters, model: v})} 
                                placeholder="ระบุรุ่น (Model)..."
                            />
                        </div>
                    </div>
                </div>

                {/* --- ส่วนขวา: ตัวเลือกและเงื่อนไขการกรองเสริม (Options Panel) --- */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <TbFilter className="text-primary-500" />
                            <h2 className="text-base font-black text-gray-800">ตัวเลือกรายงาน</h2>
                        </div>
                        
                        <div className="space-y-4">
                            {/* ตัวเลือกแสดงตามระดับสต๊อก */}
                            <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ยอดคงเหลือที่ต้องการดู</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { id: 'all', label: 'ทั้งหมด' },
                                        { id: 'stock-gt-0', label: 'Stock > 0' },
                                        { id: 'stock-lt-0', label: 'Stock < 0' },
                                        { id: 'stock-eq-0', label: 'Stock = 0' },
                                    ].map((opt) => (
                                        <button 
                                            key={opt.id}
                                            onClick={() => setReportOption(opt.id)}
                                            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${reportOption === opt.id ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-500 border-gray-100 hover:border-primary-200'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* ตัวเลือกการเรียงลำดับข้อมูล */}
                            <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เรียงลำดับข้อมูลตาม</p>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { id: 'partno', label: 'รหัสสินค้า' },
                                        { id: 'group', label: 'กลุ่มสินค้า' },
                                        { id: 'locat', label: 'ที่เก็บ' },
                                    ].map((opt) => (
                                        <button 
                                            key={opt.id}
                                            onClick={() => setSortOption(opt.id)}
                                            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${sortOption === opt.id ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-gray-500 border-gray-100 hover:border-emerald-200'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* การตั้งค่า Flags (เช่น ไม่รวมรายการที่ยอดเป็น 0) */}
                        <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                            {[
                                { id: 'excludeZero', label: 'ไม่รวมรายการที่ Onh=0, Allo=0' },
                                { id: 'noConsumables', label: 'ไม่รวมวัสดุสิ้นเปลือง' },
                            ].map((flag: any) => (
                                <label key={flag.id} className="flex items-center gap-3 cursor-pointer group">
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${flags[flag.id as keyof typeof flags] ? 'bg-primary-500 border-primary-500' : 'border-gray-200 group-hover:border-primary-300'}`}>
                                        <input 
                                            type="checkbox" 
                                            checked={flags[flag.id as keyof typeof flags]}
                                            onChange={(e) => setFlags({...flags, [flag.id]: e.target.checked})}
                                            className="hidden"
                                        />
                                        {flags[flag.id as keyof typeof flags] && <TbChevronDown className="text-white rotate-180" size={16} />}
                                    </div>
                                    <span className={`text-sm font-bold transition-colors ${flags[flag.id as keyof typeof flags] ? 'text-gray-800' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                        {flag.label}
                                    </span>
                                </label>
                            ))}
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
                            รายละเอียดสินค้าคงเหลือแยกตามคลัง (Stock Balance Report)
                        </h3>
                        <div className="flex items-center gap-4">
                            <div className="px-5 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-xs font-black uppercase tracking-wider border border-emerald-100">
                                มูลค่าคงคลังรวม: 1,240,500.00 บาท
                            </div>
                            <span className="px-5 py-2 bg-orange-50 text-orange-700 rounded-2xl text-xs font-black uppercase tracking-wider border border-orange-100">
                                342 รายการพบ
                            </span>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50/30 text-gray-400">
                                <tr>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100">รหัสสินค้า (SKU)</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100">ชื่อรายการสินค้า</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-center">คลัง / ที่เก็บ</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-right">จำนวนคงเหลือ</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-right">จองไว้ (Allocated)</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-right">จำนวนที่ขายได้</th>
                                    <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[2.5px] border-b border-gray-100 text-center">หน่วยนับ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {[
                                    { sku: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ INDEX', loc: 'คลังของแถม', onh: 45, allo: 5, avail: 40, unit: 'ใบ' },
                                    { sku: 'GF-0002', name: 'เสื้อแจ็คเก็ต HONDA (L)', loc: 'คลังหลัก', onh: 120, allo: 0, avail: 120, unit: 'ตัว' },
                                    { sku: 'SP-1201', name: 'น้ำมันเครื่อง 4T (0.8L)', loc: 'คลังอะไหล่', onh: 24, allo: 10, avail: 14, unit: 'ขวด' },
                                    { sku: 'SP-2240', name: 'ไส้กรองอากาศแท้ (Wave)', loc: 'คลังอะไหล่', onh: 0, allo: 0, avail: 0, unit: 'ชิ้น' },
                                ].map((item, idx) => (
                                    <tr key={idx} className="hover:bg-orange-50/20 transition-all group cursor-pointer">
                                        <td className="px-8 py-7 text-sm font-black text-orange-600 tracking-tight">{item.sku}</td>
                                        <td className="px-8 py-7">
                                            <span className="text-base font-black text-gray-700 leading-tight">{item.name}</span>
                                        </td>
                                        <td className="px-8 py-7 text-center">
                                            <span className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-widest bg-gray-100 text-gray-500 border border-gray-200/50">
                                                {item.loc}
                                            </span>
                                        </td>
                                        <td className="px-8 py-7 text-right text-xl font-black text-gray-800">{item.onh}</td>
                                        <td className="px-8 py-7 text-right text-base font-bold text-rose-400">{item.allo}</td>
                                        <td className="px-8 py-7 text-right text-xl font-black text-emerald-600">{item.avail}</td>
                                        <td className="px-8 py-7 text-center text-sm font-black text-gray-400">{item.unit}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                        <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-black text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                            ดูรายการสต็อกเพิ่มเติมทั้งหมด (LOAD MORE)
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
                        <h3 className="text-2xl font-black text-gray-800 tracking-tight">พร้อมประมวลผลข้อมูล</h3>
                        <p className="text-sm text-gray-400 font-bold leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูข้อมูลในรูปแบบตาราง</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InventoryBalanceReport;

