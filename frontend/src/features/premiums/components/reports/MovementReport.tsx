import { useState, useEffect } from 'react';
import { 
    TbFileAnalytics, 
    TbSearch, 
    TbPrinter, 
    TbScreenShare, 
    TbX,
    TbFolder,
    TbCalendar,
    TbClock,
    TbArrowRight,
    TbInfoCircle,
    TbSettings
} from 'react-icons/tb';

interface MovementReportProps {
    onClose?: () => void;
}

const MovementReport = ({ onClose }: MovementReportProps) => {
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
        fromDate: '2024-04-01',
        toDate: '2024-04-25',
        productGroup: '',
        branch: '',
        fromPartNo: '',
        toPartNo: '',
    });

    const [option, setOption] = useState('payable');
    const [printerType, setPrinterType] = useState('dot-matrix');
    const [onlyMovement, setOnlyMovement] = useState(false);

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
            <div className="bg-white rounded-[24px] shadow-2xl shadow-gray-900/20 border border-gray-100 overflow-hidden w-full max-w-4xl relative animate-in zoom-in-95 duration-300">
                
                {/* Header Bar - Using Primary Orange to match the theme */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-8 py-5 flex items-center justify-center relative">
                    <div className="absolute left-6 text-white/80">
                        <TbClock size={24} />
                    </div>
                    <h2 className="text-xl font-black text-white tracking-wider">รายงานสต็อกการเคลื่อนไหว</h2>
                    <button 
                        onClick={onClose}
                        className="absolute right-6 text-white/80 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
                    >
                        <TbX size={24} />
                    </button>
                </div>

                <div className="p-8 space-y-8 max-h-[90vh] overflow-y-auto">
                    
                    {/* Date Range Section */}
                    <div className="flex flex-col md:flex-row items-center gap-6 p-6 rounded-[20px] bg-primary-50/30 border border-primary-100/50">
                        <div className="flex-1 w-full space-y-1.5">
                            <label className="text-[11px] font-black text-primary-600 uppercase tracking-wider ml-1">จาก วันที่</label>
                            <div className="relative">
                                <input 
                                    type="date" 
                                    value={filters.fromDate}
                                    onChange={(e) => setFilters({...filters, fromDate: e.target.value})}
                                    className="w-full px-4 py-2.5 bg-white border border-primary-200 rounded-xl text-sm font-bold text-gray-700 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" size={18} />
                            </div>
                        </div>
                        <div className="hidden md:flex items-center justify-center mt-4 text-primary-300">
                            <TbArrowRight size={24} />
                        </div>
                        <div className="flex-1 w-full space-y-1.5">
                            <label className="text-[11px] font-black text-primary-600 uppercase tracking-wider ml-1">ถึง วันที่</label>
                            <div className="relative">
                                <input 
                                    type="date" 
                                    value={filters.toDate}
                                    onChange={(e) => setFilters({...filters, toDate: e.target.value})}
                                    className="w-full px-4 py-2.5 bg-white border border-primary-200 rounded-xl text-sm font-bold text-gray-700 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                                />
                                <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-primary-400 pointer-events-none" size={18} />
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-gray-100" />

                    {/* Filter Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
                        <InputWithLookup 
                            label="กลุ่มสินค้า" 
                            value={filters.productGroup} 
                            onChange={(v: string) => setFilters({...filters, productGroup: v})} 
                        />
                        <InputWithLookup 
                            label="สาขา" 
                            value={filters.branch} 
                            onChange={(v: string) => setFilters({...filters, branch: v})} 
                        />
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

                    {/* Info Text */}
                    <div className="flex justify-center">
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-full text-[12px] font-bold text-gray-400 italic">
                            <TbInfoCircle size={16} />
                            ** ระบุรหัสสินค้าเต็ม หรือ เฉพาะอักษรตัวแรก **
                        </div>
                    </div>

                    <div className="h-px bg-gray-100" />

                    {/* Bottom Controls */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        
                        {/* Option Group */}
                        <div className="lg:col-span-4 space-y-4">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Option</h4>
                            <div className="space-y-2">
                                {[
                                    { id: 'payable', label: 'รายงานตามยอดจ่ายได้' },
                                    { id: 'balance', label: 'รายงานตามยอดคงเหลือ' },
                                ].map((opt) => (
                                    <label key={opt.id} className="flex items-center gap-3 p-2 cursor-pointer group">
                                        <input 
                                            type="radio" 
                                            checked={option === opt.id}
                                            onChange={() => setOption(opt.id)}
                                            className="w-5 h-5 text-primary-600 border-gray-300 focus:ring-primary-500/30 transition-all" 
                                        />
                                        <span className={`text-[14px] font-bold transition-colors ${option === opt.id ? 'text-primary-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                            {opt.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Printer Group */}
                        <div className="lg:col-span-4 space-y-4">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">เครื่องพิมพ์</h4>
                            <div className="space-y-2">
                                {[
                                    { id: 'dot-matrix', label: 'Dot Matrix' },
                                    { id: 'laser', label: 'Laser Print' },
                                ].map((opt) => (
                                    <label key={opt.id} className="flex items-center gap-3 p-2 cursor-pointer group">
                                        <input 
                                            type="radio" 
                                            checked={printerType === opt.id}
                                            onChange={() => setPrinterType(opt.id)}
                                            className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500/30 transition-all" 
                                        />
                                        <span className={`text-[14px] font-bold transition-colors ${printerType === opt.id ? 'text-blue-700' : 'text-gray-500 group-hover:text-gray-700'}`}>
                                            {opt.label}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="lg:col-span-4 flex flex-col gap-3 justify-center">
                            <button className="flex items-center justify-between px-6 py-3.5 bg-white border-2 border-gray-100 rounded-2xl text-gray-700 font-black hover:border-primary-500 hover:text-primary-600 hover:bg-primary-50 transition-all group shadow-sm">
                                <span className="text-lg">Print</span>
                                <div className="p-1.5 bg-gray-50 rounded-lg group-hover:bg-primary-100 transition-colors">
                                    <TbPrinter size={20} className="text-gray-400 group-hover:text-primary-600" />
                                </div>
                            </button>
                            <button className="flex items-center justify-between px-6 py-3.5 bg-white border-2 border-primary-500 rounded-2xl text-primary-600 font-black hover:bg-primary-500 hover:text-white transition-all group shadow-md shadow-primary-100">
                                <span className="text-lg">Screen</span>
                                <div className="p-1.5 bg-primary-50 rounded-lg group-hover:bg-primary-400 transition-colors">
                                    <TbScreenShare size={20} className="text-primary-600 group-hover:text-white" />
                                </div>
                            </button>
                            <button 
                                onClick={onClose}
                                className="flex items-center justify-between px-6 py-3.5 bg-gray-50 border-2 border-transparent rounded-2xl text-gray-400 font-black hover:bg-rose-50 hover:text-rose-500 transition-all group"
                            >
                                <span className="text-lg">Close</span>
                                <div className="p-1.5 bg-white rounded-lg group-hover:bg-rose-100 transition-colors">
                                    <TbX size={20} />
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Bottom Checkbox */}
                    <div className="pt-4 border-t border-gray-50">
                        <label className="flex items-center gap-3 cursor-pointer group w-fit mx-auto lg:mx-0">
                            <input 
                                type="checkbox" 
                                checked={onlyMovement}
                                onChange={(e) => setOnlyMovement(e.target.checked)}
                                className="w-6 h-6 rounded-lg border-gray-300 text-primary-600 focus:ring-primary-500/30 transition-all"
                            />
                            <span className="text-[14px] font-bold text-gray-600 group-hover:text-gray-900">แสดงเฉพาะที่มีการเคลื่อนไหวในเดือน</span>
                        </label>
                    </div>

                    {/* Footer Message */}
                    <div className="flex items-center justify-center gap-3 py-2">
                        <TbSettings className="text-gray-200" size={18} />
                        <p className="text-[11px] font-bold text-gray-300 tracking-widest uppercase">
                            Premium Inventory Management System
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MovementReport;
