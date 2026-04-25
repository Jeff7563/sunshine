import { useState, useEffect } from 'react';
import { 
    TbFileImport, 
    TbSearch, 
    TbPrinter, 
    TbDownload, 
    TbScreenShare, 
    TbX,
    TbFolder,
    TbCalendar,
    TbListDetails,
    TbSortAscending,
    TbFilter,
    TbSettings,
    TbBuilding
} from 'react-icons/tb';

interface ReceivingReportProps {
    onClose?: () => void;
}

const ReceivingReport = ({ onClose }: ReceivingReportProps) => {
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
        vendorId: '',
        fromDate: '2026-04-23',
        toDate: '2026-04-23',
        fromPartNo: '',
        toPartNo: '',
        productGroup: '',
    });

    const [reportFormat, setReportFormat] = useState('summary-invoice');
    const [sortBy, setSortBy] = useState('receive-no');
    const [reportType, setReportType] = useState('normal');
    const [printerType, setPrinterType] = useState('laser');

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
            <div className="bg-white rounded-[24px] shadow-2xl shadow-gray-900/20 border border-gray-100 overflow-hidden w-full max-w-5xl relative animate-in zoom-in-95 duration-300">
                
                {/* Header Bar */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-8 py-5 flex items-center justify-center relative">
                    <div className="absolute left-6 text-white/80">
                        <TbFileImport size={24} />
                    </div>
                    <h2 className="text-xl font-black text-white tracking-wider">รายงานการรับสินค้า</h2>
                    <button 
                        onClick={onClose}
                        className="absolute right-6 text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
                    >
                        <TbX size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-8 max-h-[90vh] overflow-y-auto">
                    
                    {/* Top Filters Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
                        <InputWithLookup 
                            label="สาขา" 
                            value={filters.branch} 
                            onChange={(v: string) => setFilters({...filters, branch: v})} 
                        />
                        <InputWithLookup 
                            label="รหัสเจ้าหนี้" 
                            value={filters.vendorId} 
                            onChange={(v: string) => setFilters({...filters, vendorId: v})} 
                        />
                        
                        <div className="space-y-1.5 flex-1">
                            <label className="text-[11px] font-bold text-gray-500 ml-1">จากวันที่</label>
                            <div className="relative">
                                <input 
                                    type="date" 
                                    value={filters.fromDate}
                                    onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:border-primary-500 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                            </div>
                        </div>
                        <div className="space-y-1.5 flex-1">
                            <label className="text-[11px] font-bold text-gray-500 ml-1">ถึงวันที่</label>
                            <div className="relative">
                                <input 
                                    type="date" 
                                    value={filters.toDate}
                                    onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 focus:border-primary-500 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                            </div>
                        </div>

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
                        
                        <InputWithLookup 
                            label="กลุ่มสินค้า" 
                            value={filters.productGroup} 
                            onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                        />
                    </div>

                    <div className="h-px bg-gray-50" />

                    {/* Bottom Options Sections */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        
                        {/* Left Column: Format & Specific */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbListDetails className="text-primary-500" /> รูปแบบ
                                </h4>
                                <div className="space-y-1">
                                    {[
                                        { id: 'detail', label: 'แจงรายการ' },
                                        { id: 'summary-invoice', label: 'สรุปตาม Invoice' },
                                        { id: 'summary-group', label: 'สรุปตามกลุ่มสินค้า' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-3 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={reportFormat === opt.id}
                                                onChange={() => setReportFormat(opt.id)}
                                                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${reportFormat === opt.id ? 'text-primary-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbFilter className="text-emerald-500" /> รายงานเฉพาะ
                                </h4>
                                <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                                    {[
                                        { id: 'normal', label: 'รับเข้าปกติ' },
                                        { id: 'transfer', label: 'รับโอนจากสาขา' },
                                        { id: 'all', label: 'ทั้งหมด' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-3 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={reportType === opt.id}
                                                onChange={() => setReportType(opt.id)}
                                                className="w-4 h-4 text-emerald-600 border-gray-300 focus:ring-emerald-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${reportType === opt.id ? 'text-emerald-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Middle Column: Sorting & Printer */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbSortAscending className="text-blue-500" /> เรียงลำดับตาม
                                </h4>
                                <div className="space-y-1">
                                    {[
                                        { id: 'receive-no', label: 'เลขที่ใบรับ' },
                                        { id: 'part-no', label: 'รหัสสินค้า' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-3 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={sortBy === opt.id}
                                                onChange={() => setSortBy(opt.id)}
                                                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${sortBy === opt.id ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="p-5 rounded-[20px] border border-gray-100 bg-gray-50/50 space-y-4">
                                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <TbPrinter className="text-gray-400" /> เครื่องพิมพ์
                                </h4>
                                <div className="space-y-1">
                                    {[
                                        { id: 'dot-matrix', label: 'Dot Matrix' },
                                        { id: 'laser', label: 'Laser Print' },
                                    ].map((opt) => (
                                        <label key={opt.id} className="flex items-center gap-3 p-1.5 cursor-pointer group">
                                            <input 
                                                type="radio" 
                                                checked={printerType === opt.id}
                                                onChange={() => setPrinterType(opt.id)}
                                                className="w-4 h-4 text-gray-600 border-gray-300 focus:ring-gray-500/30" 
                                            />
                                            <span className={`text-[13px] font-bold transition-colors ${printerType === opt.id ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                                {opt.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Actions */}
                        <div className="lg:col-span-3 flex flex-col gap-3">
                            <button className="flex items-center gap-4 px-6 py-4 bg-white border-2 border-gray-100 rounded-[20px] text-gray-700 font-black hover:border-emerald-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all group shadow-sm">
                                <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                                    <TbDownload size={22} className="text-gray-400 group-hover:text-emerald-600" />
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
                        <TbSettings className="text-gray-200 animate-spin-slow" size={20} />
                        <p className="text-[12px] font-bold text-gray-300 tracking-[0.2em] uppercase">
                            Premium Inventory Receiving System
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceivingReport;
