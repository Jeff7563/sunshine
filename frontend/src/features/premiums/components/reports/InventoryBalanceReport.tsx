/**
 * หน้า "รายงานสินค้าคงเหลือ" (Inventory Balance Report)
 * ทำหน้าที่:
 * 1. แสดงยอดคงเหลือของสินค้าพรีเมียม/อะไหล่ ณ ปัจจุบัน แยกตามสาขาและคลังสินค้า
 * 2. ตรวจสอบมูลค่าสินค้าคงคลังรวม (Inventory Valuation)
 * 3. กรองข้อมูลตามรหัสสินค้า, กลุ่มสินค้า หรือระดับสต๊อก
 */
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbPrinter, 
    TbDownload, 
    TbScreenShare, 
    TbFolder, 
    TbCalendar, 
    TbChevronDown, 
    TbFilter, 
    TbSortAscending, 
    TbLock,
    TbArrowLeft,
    TbTable,
    TbInfoCircle
} from 'react-icons/tb';

const InventoryBalanceReport = () => {
    const navigate = useNavigate();

    // Filter States
    const [filters, setFilters] = useState({
        branch: '',
        productGroup: '',
        month: '04',
        year: '2024',
        fromPartNo: '',
        toPartNo: '',
        location: '',
        vendor: '',
        priceLevel: '1',
        model: '',
        brand: '',
        warehouse: ''
    });

    const [reportOption, setReportOption] = useState('all');
    const [sortOption, setSortOption] = useState('partno');
    const [printerType, setPrinterType] = useState('dot-matrix');
    const [flags, setFlags] = useState({
        excludeZero: true,
        noConsumables: false,
        noBookValue: false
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
            {/* Control Bar */}
            <div className="bg-white rounded-3xl border border-gray-100 p-4 mb-6 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="p-3 bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-primary-600 rounded-2xl transition-all border border-gray-100 active:scale-95"
                    >
                        <TbArrowLeft size={22} />
                    </button>
                    <div className="h-10 w-px bg-gray-100" />
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-500/20">
                            <TbFileAnalytics size={22} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-gray-800 leading-none">รายงานสินค้าคงเหลือ</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1.5">Inventory Balance Analysis</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-600 hover:border-emerald-500 hover:text-emerald-600 transition-all">
                        <TbDownload size={18} /> Export
                    </button>
                    <button className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-100 rounded-xl text-sm font-bold text-gray-600 hover:border-primary-500 hover:text-primary-600 transition-all">
                        <TbPrinter size={18} /> Print
                    </button>
                    <button 
                        onClick={() => setShowResult(true)}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-black shadow-lg shadow-primary-600/20 hover:bg-primary-700 transition-all active:scale-95"
                    >
                        <TbScreenShare size={18} /> ประมวลผลหน้าจอ
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Panel: Search & Filters */}
                <div className="lg:col-span-8 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-1.5 h-6 bg-primary-500 rounded-full" />
                            <h2 className="text-base font-black text-gray-800">เงื่อนไขการออกรายงาน</h2>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                            <div className="flex gap-4">
                                <InputField 
                                    label="สาขา" 
                                    value={filters.branch} 
                                    onChange={(v: string) => setFilters({...filters, branch: v})} 
                                />
                                <InputField 
                                    label="กลุ่มสินค้า" 
                                    value={filters.productGroup} 
                                    onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-wider ml-1">ข้อมูล ณ เดือน / ปี</label>
                                <div className="flex gap-3">
                                    <div className="relative flex-1">
                                        <input 
                                            type="text" 
                                            value={filters.month}
                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold text-center text-gray-700 outline-none"
                                            readOnly
                                        />
                                        <TbCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                    <input 
                                        type="number" 
                                        value={filters.year}
                                        onChange={(e) => setFilters({...filters, year: e.target.value})}
                                        className="w-28 px-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold text-center text-gray-700 shadow-sm outline-none"
                                    />
                                    <button className="p-3 bg-gray-100 text-gray-400 rounded-2xl hover:bg-primary-50 hover:text-primary-600 transition-all border border-gray-100">
                                        <TbLock size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <InputField 
                                    label="จากรหัสสินค้า" 
                                    value={filters.fromPartNo} 
                                    onChange={(v: string) => setFilters({...filters, fromPartNo: v})} 
                                />
                                <InputField 
                                    label="ถึงรหัสสินค้า" 
                                    value={filters.toPartNo} 
                                    onChange={(v: string) => setFilters({...filters, toPartNo: v})} 
                                />
                            </div>

                            <div className="flex gap-4">
                                <InputField 
                                    label="ยี่ห้อสินค้า" 
                                    value={filters.brand} 
                                    onChange={(v: string) => setFilters({...filters, brand: v})} 
                                />
                                <div className="space-y-1.5 w-1/3">
                                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-wider ml-1">ระดับราคา</label>
                                    <select 
                                        value={filters.priceLevel}
                                        onChange={(e) => setFilters({...filters, priceLevel: e.target.value})}
                                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-sm outline-none appearance-none cursor-pointer"
                                    >
                                        {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <InputField 
                                    label="สถานที่เก็บ" 
                                    value={filters.location} 
                                    icon={TbSearch}
                                    onChange={(v: string) => setFilters({...filters, location: v})} 
                                />
                                <InputField 
                                    label="Vendor" 
                                    value={filters.vendor} 
                                    onChange={(v: string) => setFilters({...filters, vendor: v})} 
                                />
                            </div>

                            <InputField 
                                label="รุ่นสินค้า" 
                                value={filters.model} 
                                onChange={(v: string) => setFilters({...filters, model: v})} 
                            />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Options & Summary */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <TbFilter className="text-primary-500" />
                            <h2 className="text-base font-black text-gray-800">ตัวเลือกรายงาน</h2>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ต้องการเฉพาะ</p>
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

                            <div className="p-4 rounded-2xl bg-gray-50/50 border border-gray-50 space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เรียงลำดับตาม</p>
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

            {/* Results Section Placeholder */}
            <div className={`mt-8 bg-white rounded-[40px] border border-gray-100 p-12 text-center transition-all ${showResult ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4'}`}>
                <div className="max-w-md mx-auto space-y-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto text-gray-200 mb-6">
                        <TbTable size={40} />
                    </div>
                    <h3 className="text-xl font-black text-gray-800">พร้อมประมวลผลข้อมูล</h3>
                    <p className="text-sm text-gray-400 font-medium">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผลหน้าจอ" เพื่อดูข้อมูลในรูปแบบตาราง</p>
                    <div className="flex items-center justify-center gap-2 pt-4">
                        <TbInfoCircle className="text-primary-500" />
                        <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest italic">
                            Report will be generated in real-time from central database
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InventoryBalanceReport;

