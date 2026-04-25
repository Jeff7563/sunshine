import { useState, useEffect } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbPrinter, 
    TbDownload, 
    TbScreenShare, 
    TbX,
    TbFolder,
    TbCalendar,
    TbChevronDown,
    TbFilter,
    TbSortAscending,
    TbSettings,
    TbLock
} from 'react-icons/tb';

interface InventoryBalanceReportProps {
    onClose?: () => void;
}

const InventoryBalanceReport = ({ onClose }: InventoryBalanceReportProps) => {
    // Handle Escape key to close
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose?.();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);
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

    // Helper for input groups with lookup icons
    const InputWithLookup = ({ label, value, onChange, placeholder, icon: Icon = TbFolder }: any) => (
        <div className="space-y-1.5 flex-1">
            <label className="text-[11px] font-bold text-gray-500 ml-1 flex items-center gap-1.5">
                {label}
            </label>
            <div className="relative group">
                <input 
                    type="text" 
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all"
                />
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                    <Icon size={18} />
                </button>
            </div>
        </div>
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
            {/* Click outside to close */}
            <div className="absolute inset-0" onClick={onClose} />

            {/* Main Dialog Container */}
            <div className="bg-white rounded-[24px] shadow-2xl shadow-gray-900/20 border border-gray-100 overflow-hidden w-full max-w-6xl relative animate-in zoom-in-95 duration-300">
                
                {/* Header Bar - Modern Blueish Gradient or Primary Orange */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-8 py-5 flex items-center justify-center relative">
                    <div className="absolute left-6 text-white/80">
                        <TbFileAnalytics size={24} />
                    </div>
                    <h2 className="text-xl font-black text-white tracking-wider">รายงานสินค้าคงเหลือ</h2>
                    <button 
                        onClick={onClose}
                        className="absolute right-6 text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
                    >
                        <TbX size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-8 max-h-[90vh] overflow-y-auto">
                    {/* ... (rest of the code stays same until buttons) */}
                    {/* Top Filters Grid - Matching legacy layout structure */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-5">
                        {/* Row 1 */}
                        <div className="flex gap-4 col-span-1 md:col-span-2">
                            <InputWithLookup 
                                label="สาขา" 
                                value={filters.branch} 
                                onChange={(v: string) => setFilters({...filters, branch: v})} 
                            />
                            <InputWithLookup 
                                label="กลุ่มสินค้า" 
                                value={filters.productGroup} 
                                onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-gray-500 ml-1">ณ เดือน / ปี</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <input 
                                        type="text" 
                                        value={filters.month}
                                        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-center focus:border-primary-500 outline-none"
                                        readOnly
                                    />
                                    <TbCalendar className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                </div>
                                <input 
                                    type="number" 
                                    value={filters.year}
                                    onChange={(e) => setFilters({...filters, year: e.target.value})}
                                    className="w-24 px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-center focus:border-primary-500 outline-none"
                                />
                                <button className="p-2 bg-gray-100 text-gray-500 rounded-xl hover:bg-gray-200 transition-colors">
                                    <TbLock size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Row 2 */}
                        <div className="flex gap-4 col-span-1 md:col-span-2">
                            <InputWithLookup 
                                label="จากรหัสสินค้า" 
                                value={filters.fromPartNo} 
                                onChange={(v: string) => setFilters({...filters, fromPartNo: v})} 
                            />
                            <InputWithLookup 
                                label="ถึงรหัสสินค้า" 
                                value={filters.toPartNo} 
                                onChange={(v: string) => setFilters({...filters, toPartNo: v})} 
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-bold text-gray-500 ml-1">ราคาขายระดับ (1-4)</label>
                            <div className="relative">
                                <select 
                                    value={filters.priceLevel}
                                    onChange={(e) => setFilters({...filters, priceLevel: e.target.value})}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 appearance-none focus:border-primary-500 outline-none"
                                >
                                    {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                                <TbChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                            </div>
                        </div>

                        {/* Row 3 */}
                        <div className="flex gap-4 col-span-1 md:col-span-2">
                            <InputWithLookup 
                                label="สถานที่เก็บ" 
                                value={filters.location} 
                                icon={TbSearch}
                                onChange={(v: string) => setFilters({...filters, location: v})} 
                            />
                            <InputWithLookup 
                                label="Vendor" 
                                value={filters.vendor} 
                                onChange={(v: string) => setFilters({...filters, vendor: v})} 
                            />
                        </div>
                        <div className="col-span-1"></div>

                        {/* Row 4 */}
                        <div className="flex gap-4 col-span-1 md:col-span-2">
                            <InputWithLookup 
                                label="รุ่น" 
                                value={filters.model} 
                                onChange={(v: string) => setFilters({...filters, model: v})} 
                            />
                            <InputWithLookup 
                                label="ยี่ห้อสินค้า" 
                                value={filters.brand} 
                                onChange={(v: string) => setFilters({...filters, brand: v})} 
                            />
                        </div>
                    </div>

                    {/* Bottom Section - Three Columns Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4">
                        
                        {/* Column 1: Report Options & Printer */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbFilter className="text-primary-500" /> ต้องการรายงานเฉพาะ
                                </h4>
                                <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                                    {[
                                        { id: 'all', label: 'ทั้งหมด' },
                                        { id: 'stock-gt-0', label: 'Stock > 0' },
                                        { id: 'stock-lt-0', label: 'Stock < 0' },
                                        { id: 'stock-eq-0', label: 'Stock = 0' },
                                        { id: 'with-locat', label: 'ที่มีสถานที่เก็บ' },
                                        { id: 'onh-diff-allo', label: 'ยอด Onh<>Allo' },
                                        { id: 'cost-le-0', label: 'ต้นทุน <= 0' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-2.5 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={reportOption === opt.id}
                                                onChange={() => setReportOption(opt.id)}
                                                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${reportOption === opt.id ? 'text-primary-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbPrinter className="text-blue-500" /> เครื่องพิมพ์
                                </h4>
                                <div className="flex gap-6">
                                    {[
                                        { id: 'dot-matrix', label: 'Dot Matrix' },
                                        { id: 'laser', label: 'Laser Print' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-2.5 p-1 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={printerType === opt.id}
                                                onChange={() => setPrinterType(opt.id)}
                                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${printerType === opt.id ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Column 2: Sorting & Flags */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4 h-full">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbSortAscending className="text-emerald-500" /> เรียงลำดับข้อมูล
                                </h4>
                                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                                    {[
                                        { id: 'partno', label: 'รหัสสินค้า' },
                                        { id: 'group', label: 'รหัสกลุ่มสินค้า' },
                                        { id: 'model', label: 'รหัสรุ่นสินค้า' },
                                        { id: 'locat', label: 'ที่เก็บสินค้า' },
                                        { id: 'vendor', label: 'Vendor' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-2.5 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={sortOption === opt.id}
                                                onChange={() => setSortOption(opt.id)}
                                                className="w-4 h-4 text-emerald-600 border-gray-300 focus:ring-emerald-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${sortOption === opt.id ? 'text-emerald-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                <div className="mt-6 pt-6 border-t border-gray-200/60 space-y-3">
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className="relative flex items-center">
                                            <input 
                                                type="checkbox" 
                                                checked={flags.excludeZero}
                                                onChange={(e) => setFlags({...flags, excludeZero: e.target.checked})}
                                                className="w-5 h-5 rounded-lg border-gray-300 text-primary-600 focus:ring-primary-500/30 transition-all"
                                            />
                                        </div>
                                        <span className="text-[13px] font-bold text-gray-600 group-hover:text-gray-900">ยกเว้นรายการที่ Onh=0, Allo=0</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <input 
                                            type="checkbox" 
                                            checked={flags.noConsumables}
                                            onChange={(e) => setFlags({...flags, noConsumables: e.target.checked})}
                                            className="w-5 h-5 rounded-lg border-gray-300 text-primary-600 focus:ring-primary-500/30" 
                                        />
                                        <span className="text-[13px] font-bold text-gray-600 group-hover:text-gray-900">ไม่ต้องรายงานวัสดุสิ้นเปลือง</span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <input 
                                            type="checkbox" 
                                            checked={flags.noBookValue}
                                            onChange={(e) => setFlags({...flags, noBookValue: e.target.checked})}
                                            className="w-5 h-5 rounded-lg border-gray-300 text-primary-600 focus:ring-primary-500/30" 
                                        />
                                        <span className="text-[13px] font-bold text-gray-600 group-hover:text-gray-900">ไม่ต้องแสดงมูลค่าทางบัญชี</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Column 3: Actions */}
                        <div className="lg:col-span-3 flex flex-col gap-3">
                            <button className="flex items-center gap-4 px-6 py-4 bg-white border-2 border-gray-100 rounded-[20px] text-gray-700 font-black hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-all group shadow-sm">
                                <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-primary-100 transition-colors">
                                    <TbDownload size={22} className="text-gray-400 group-hover:text-primary-600" />
                                </div>
                                <span className="text-lg">Export</span>
                            </button>
                            <button className="flex items-center gap-4 px-6 py-4 bg-white border-2 border-gray-100 rounded-[20px] text-gray-700 font-black hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-all group shadow-sm">
                                <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-primary-100 transition-colors">
                                    <TbPrinter size={22} className="text-gray-400 group-hover:text-primary-600" />
                                </div>
                                <span className="text-lg">Print</span>
                            </button>
                            <button className="flex items-center gap-4 px-6 py-4 bg-white border-2 border-primary-500 rounded-[20px] text-primary-600 font-black hover:bg-primary-500 hover:text-white transition-all group shadow-md shadow-primary-100">
                                <div className="p-2 bg-primary-50 rounded-xl group-hover:bg-primary-400 transition-colors">
                                    <TbScreenShare size={22} className="text-primary-600 group-hover:text-white" />
                                </div>
                                <span className="text-lg">Screen</span>
                            </button>
                            <button 
                                onClick={onClose}
                                className="mt-auto flex items-center gap-4 px-6 py-4 bg-gray-50 border-2 border-transparent rounded-[20px] text-gray-400 font-black hover:bg-rose-50 hover:text-rose-500 transition-all group"
                            >
                                <div className="p-2 bg-white rounded-xl group-hover:bg-rose-100 transition-colors">
                                    <TbX size={22} />
                                </div>
                                <span className="text-lg">Close</span>
                            </button>
                        </div>
                    </div>

                    {/* Footer Message */}
                    <div className="flex items-center justify-center gap-3 py-4 border-t border-gray-50">
                        <TbSettings className="text-gray-300" size={18} />
                        <p className="text-[12px] font-bold text-gray-400 tracking-wide italic">
                            *** สิทธิการเห็นต้นทุน ขึ้นอยู่กับ Password ที่ Set ไว้ ***
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InventoryBalanceReport;

