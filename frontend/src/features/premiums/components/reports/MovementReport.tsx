/**
 * หน้า "รายงานความเคลื่อนไหวสินค้า" (Inventory Movement Report)
 * ทำหน้าที่:
 * 1. ตรวจสอบประวัติการรับ-จ่าย (In/Out) ของสินค้าแต่ละรายการในช่วงเวลาที่กำหนด
 * 2. ติดตามลำดับเหตุการณ์ (Audit Trail) ของสต๊อกเพื่อหาที่มาของยอดคงเหลือ
 * 3. แสดงยอดคงเหลือยกมา และยอดคงเหลือปลายงวด
 */
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbPrinter, 
    TbScreenShare, 
    TbFolder, 
    TbCalendar, 
    TbClock, 
    TbArrowRight, 
    TbInfoCircle, 
    TbSettings, 
    TbArrowLeft,
    TbTable,
    TbDownload,
    TbHistory,
    TbChevronDown
} from 'react-icons/tb';

const MovementReport = () => {
    const navigate = useNavigate();

    // Filter States
    const [filters, setFilters] = useState({
        fromDate: '2024-04-01',
        toDate: '2024-04-25',
        productGroup: '',
        branch: '',
        fromPartNo: '',
        toPartNo: '',
    });

    const [option, setOption] = useState('payable');
    const [onlyMovement, setOnlyMovement] = useState(false);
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
                        <div className="p-2.5 bg-emerald-500 text-white rounded-xl shadow-lg shadow-emerald-500/20">
                            <TbHistory size={22} />
                        </div>
                        <div>
                            <h1 className="text-lg font-black text-gray-800 leading-none">รายงานสต็อกการเคลื่อนไหว</h1>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-1.5">Stock Movement Analysis</p>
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
                            <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                            <h2 className="text-base font-black text-gray-800">ช่วงเวลาและขอบเขตข้อมูล</h2>
                        </div>

                        {/* Date Range Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 p-6 rounded-3xl bg-gray-50/50 border border-gray-100">
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-wider ml-1">ตั้งแต่วันที่</label>
                                <div className="relative">
                                    <input 
                                        type="date" 
                                        value={filters.fromDate}
                                        onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-sm outline-none"
                                    />
                                    <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={18} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-gray-400 uppercase tracking-wider ml-1">ถึงวันที่</label>
                                <div className="relative">
                                    <input 
                                        type="date" 
                                        value={filters.toDate}
                                        onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-bold text-gray-700 shadow-sm outline-none"
                                    />
                                    <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 pointer-events-none" size={18} />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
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
                            <InputField 
                                label="กลุ่มสินค้า" 
                                value={filters.productGroup} 
                                onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                            />
                            <InputField 
                                label="คลัง/สาขา" 
                                value={filters.branch} 
                                onChange={(v: string) => setFilters({...filters, branch: v})} 
                            />
                        </div>
                    </div>
                </div>

                {/* Right Panel: Display Options */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm h-full">
                        <div className="flex items-center gap-3 mb-6">
                            <TbSettings className="text-emerald-500" />
                            <h2 className="text-base font-black text-gray-800">รูปแบบการแสดงผล</h2>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="space-y-3">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ประเภทรายงาน</p>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 'payable', label: 'แสดงราคาที่ซื้อ (Purchase Price)' },
                                        { id: 'receivable', label: 'แสดงราคาทุน (Cost Price)' },
                                    ].map((opt) => (
                                        <button 
                                            key={opt.id}
                                            onClick={() => setOption(opt.id)}
                                            className={`flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all border ${option === opt.id ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-emerald-200'}`}
                                        >
                                            {opt.label}
                                            {option === opt.id && <TbArrowRight size={18} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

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
                                    <span className={`text-sm font-bold transition-colors ${onlyMovement ? 'text-gray-800' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                        รายงานเฉพาะที่มีการเคลื่อนไหว
                                    </span>
                                </label>
                            </div>
                        </div>

                        <div className="mt-12 p-5 rounded-2xl bg-blue-50/50 border border-blue-100 flex gap-4">
                            <TbInfoCircle className="text-blue-500 shrink-0" size={24} />
                            <p className="text-xs font-bold text-blue-700 leading-relaxed">
                                รายงานนี้จะแสดงประวัติการรับเข้าและจ่ายออกของสินค้าแต่ละรายการ (Stock Card) พร้อมคำนวณยอดคงเหลือสะสมตามลำดับเวลา
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Placeholder */}
            <div className={`mt-8 bg-white rounded-[40px] border border-gray-100 p-12 text-center transition-all ${showResult ? 'opacity-100 translate-y-0' : 'opacity-50 translate-y-4'}`}>
                <div className="max-w-md mx-auto space-y-4">
                    <div className="w-20 h-20 bg-gray-50 rounded-[32px] flex items-center justify-center mx-auto text-gray-200 mb-6">
                        <TbTable size={40} />
                    </div>
                    <h3 className="text-xl font-black text-gray-800">พร้อมประมวลผลข้อมูล</h3>
                    <p className="text-sm text-gray-400 font-medium">กรุณาเลือกช่วงเวลาที่ต้องการตรวจสอบ จากนั้นกดปุ่ม "ประมวลผลหน้าจอ"</p>
                </div>
            </div>
        </div>
    );
};

export default MovementReport;
