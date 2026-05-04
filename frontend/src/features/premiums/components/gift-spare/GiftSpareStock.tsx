/**
 * หน้า "สต๊อกของแถม + อะไหล่" (Gift & Spare Parts Stock Dashboard)
 * ทำหน้าที่:
 * 1. แสดงรายการสินค้าคงเหลือทั้งหมดแบบ Real-time (Full Width Dashboard)
 * 2. จัดการธุรกรรมด่วน: ตัดค้างของแถม, ขายหน้าร้าน, และบันทึกค่าเสื่อมสภาพ
 * 3. แจ้งเตือนรายการสินค้าสต๊อกต่ำหรือต้องสั่งซื้อเพิ่ม (Refill Alerts)
 * 4. ส่งออกข้อมูล (Export) เป็นไฟล์ Excel/CSV เพื่อการทำรายงาน
 */
import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
    TbBox, TbTruckDelivery, TbTrendingDown, 
    TbPlus, TbSearch, TbFileText, TbPrinter, TbDownload,
    TbArrowLeft, TbCheck,
    TbCurrencyDollar, TbHistory, TbTruckReturn, TbBuildingWarehouse
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';   
import ProductSalesPage from '../sales/ProductSalesPage';
import ProductManagementPage from './ProductManagementPage';
import OrderTrackingPage from './OrderTrackingPage';
import WarehouseStatusPage from './WarehouseStatusPage';

type GiftCategory = 'ของแถม' | 'อะไหล่';

interface GiftStockItem {
    id: number;
    code: string;
    name: string;
    category: GiftCategory;
    stock: number;
    pendingQty: number;
    reservedQty: number;
    unitPrice: number;
    sellPrice: number;
    port: string;
    contractNo: string;
    isDiscontinued: boolean;
    recommendation: 'should_order' | 'normal' | 'discontinued';
    depreciationRate: number;
    lastMovementDate: string;
}

// map สถานะ → สี + label
const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
    should_order: { label: 'เติมสต๊อก', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', dot: 'bg-amber-400' },
    normal:       { label: 'ปกติ',      bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', dot: 'bg-emerald-400' },
    discontinued: { label: 'เลิกผลิต', bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', dot: 'bg-red-400' },
};

const initialItems: GiftStockItem[] = [
    { id: 1, code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', category: 'ของแถม', stock: 4, pendingQty: 8, reservedQty: 3, unitPrice: 950, sellPrice: 1200, port: 'PORT-A', contractNo: 'CN-2604-1001', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 10, lastMovementDate: '2024-04-28' },
    { id: 2, code: 'GF-0002', name: 'เสื้อกันฝน', category: 'ของแถม', stock: 30, pendingQty: 2, reservedQty: 0, unitPrice: 180, sellPrice: 250, port: 'PORT-A', contractNo: 'CN-2604-1002', isDiscontinued: false, recommendation: 'normal', depreciationRate: 5, lastMovementDate: '2024-04-25' },
    { id: 3, code: 'SP-1201', name: 'ผ้าเบรกหน้า', category: 'อะไหล่', stock: 10, pendingQty: 5, reservedQty: 4, unitPrice: 420, sellPrice: 580, port: 'PORT-B', contractNo: 'CN-2604-1003', isDiscontinued: true, recommendation: 'discontinued', depreciationRate: 20, lastMovementDate: '2023-12-15' },
    { id: 4, code: 'SP-2340', name: 'แบตเตอรี่ 5A', category: 'อะไหล่', stock: 0, pendingQty: 7, reservedQty: 1, unitPrice: 1250, sellPrice: 1590, port: 'PORT-C', contractNo: 'CN-2604-1004', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 15, lastMovementDate: '2024-04-10' },
    { id: 5, code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, pendingQty: 0, reservedQty: 0, unitPrice: 2450, sellPrice: 3100, port: 'PORT-D', contractNo: 'CN-2604-1005', isDiscontinued: false, recommendation: 'normal', depreciationRate: 50, lastMovementDate: '2023-05-20' },
];

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialView = (searchParams.get('view') as any) || 'dashboard';
    const [view, setView] = useState<'dashboard' | 'cut-pending' | 'front-sale' | 'depreciation' | 'import' | 'management' | 'track-order' | 'warehouse-status'>(initialView);
    const [items, setItems] = useState<GiftStockItem[]>(initialItems);
    const [search, setSearch] = useState('');
    const [showDiscontinued, setShowDiscontinued] = useState(true);
    const [pageSize, setPageSize] = useState<number>(10);
    const [alertPageSize, setAlertPageSize] = useState<number>(5);

    // Sync view with URL params
    useEffect(() => {
        const v = searchParams.get('view');
        if (v) {
            setView(v as any);
        } else {
            setView('dashboard');
        }
    }, [searchParams]);

    // Form States
    const [cutForm, setCutForm] = useState({ itemCode: '', qty: 1, contractNo: '', port: '' });
    const [depreciationForm, setDepreciationForm] = useState({ itemCode: '', qty: 1, rate: 0, reason: '' });

    // เปลี่ยนสถานะสต๊อกในตาราง
    const handleStatusChange = (id: number, newStatus: string) => {
        setItems(prev => prev.map(item =>
            item.id === id
                ? { ...item, recommendation: newStatus as GiftStockItem['recommendation'], isDiscontinued: newStatus === 'discontinued' }
                : item
        ));
    };

    const filteredItems = useMemo(() => {
        const term = search.trim().toLowerCase();
        let list = items;
        if (!showDiscontinued) {
            list = list.filter(item => !item.isDiscontinued);
        }
        if (!term) return list;
        return list.filter((item) => item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
    }, [items, search, showDiscontinued]);

    // --- Derived Alerts & Analytics ---
    const getDaysSince = (dateString: string) => {
        if (!dateString) return 0;
        const diff = new Date().getTime() - new Date(dateString).getTime();
        return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    };

    const criticalAlerts = useMemo(() => {
        return items.filter(item => item.stock <= 5 || item.recommendation === 'should_order')
                    .sort((a, b) => a.stock - b.stock);
    }, [items]);

    const inactiveAlerts = useMemo(() => {
        return items.filter(item => getDaysSince(item.lastMovementDate) > 90)
                    .sort((a, b) => getDaysSince(b.lastMovementDate) - getDaysSince(a.lastMovementDate));
    }, [items]);

    const handleExport = () => {
        const ws = XLSX.utils.json_to_sheet(filteredItems);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Stock');
        XLSX.writeFile(wb, `Stock_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handleAction = (title: string, callback: () => void) => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: `คุณต้องการบันทึกรายการ ${title} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580cff',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                callback();
                void Swal.fire({ title: 'สำเร็จ!', text: 'บันทึกข้อมูลเรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
                setView('dashboard');
            }
        });
    };

    // Helper for Form Inputs
    const FormInput = ({ label, value, onChange, placeholder, type = "text", icon: Icon }: any) => (
        <div className="space-y-1.5 flex-1 min-w-[240px]">
            <label className="text-sm font-bold text-gray-500 ml-1 uppercase tracking-wide">{label}</label>
            <div className="relative group">
                <input 
                    type={type} 
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="text-sm font-semibold w-full pl-4 pr-10 py-3 bg-white text-gray-800 border border-gray-200 rounded-xl shadow-sm focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all"
                />
                {Icon && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-orange-500 transition-colors">
                        <Icon size={18} />
                    </div>
                )}
            </div>
        </div>
    );

    // --- VIEW: DASHBOARD (MAIN) ---
    if (view === 'dashboard') {
        return (
            <div className="flex flex-col gap-8">
                {/* Quick Transaction Section */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                        <h2 className="text-2xl font-bold text-gray-800">บันทึกด่วน</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                        {[
                            { label: 'รับสินค้าเข้า', icon: TbTruckDelivery, desc: 'บันทึกรับของแถมใหม่', color: 'bg-white border-gray-200 text-orange-600', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/receive') },
                            { label: 'ติดตามใบสั่งซื้อ', icon: TbSearch, desc: 'เช็กสถานะการจัดส่ง', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('track-order') },
                            { label: 'เบิกของแถม', icon: TbPlus, desc: 'จ่ายของตามสัญญา/Port', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/withdrawal') },
                            { label: 'ส่งคืนผู้จำหน่าย', icon: TbTruckReturn, desc: 'บันทึกส่งของคืน Vendor', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/return-vendor') },
                            { label: 'ขายหน้าร้าน', icon: TbCurrencyDollar, desc: 'ขายปลีกตัดสต๊อกทันที', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('front-sale') },
                            { label: 'สถานะคลังทั้งหมด', icon: TbBuildingWarehouse, desc: 'เช็กยอดแยกตามสาขา', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('warehouse-status') },
                            { label: 'บันทึกค่าเสื่อม', icon: TbTrendingDown, desc: 'ปรับลดมูลค่าสินค้าชำรุด', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/depreciation') },
                        ].map((act, i) => (
                            <button 
                                key={i} 
                                onClick={act.action} 
                                className={`flex flex-col text-left p-5 border rounded-xl transition-all hover:shadow-md active:scale-95 ${i === 0 ? 'bg-[#fffaf6] border-orange-300' : 'bg-[#fffaf6] border-orange-100 hover:border-orange-200'}`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center shadow-sm border transition-all ${i === 0 ? 'bg-orange-600 border-orange-500 text-white' : 'bg-white text-orange-600 border-gray-100'}`}>
                                        <act.icon size={24} />
                                    </div>
                                    <h4 className={`text-base font-bold ${i === 0 ? 'text-orange-900' : 'text-gray-800'}`}>
                                        {act.label}
                                    </h4>
                                </div>
                                <p className={`text-[11px] font-bold mt-4 uppercase tracking-wider ${i === 0 ? 'text-orange-500/70' : 'text-gray-400'}`}>
                                    {act.desc}
                                </p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stock Alerts & Inactive Items - Moved to Top & Full Width */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                <TbBox size={22} className="text-orange-600" /> การแจ้งเตือน & วิเคราะห์สต๊อก
                            </h3>
                            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 shadow-sm ml-4">
                                <span className="text-sm font-semibold text-gray-500">แสดง</span>
                                <select 
                                    className="bg-transparent text-sm font-semibold text-orange-600 outline-none cursor-pointer"
                                    value={alertPageSize}
                                    onChange={(e) => setAlertPageSize(Number(e.target.value))}
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>
                                <span className="text-sm font-semibold text-gray-500">รายการ</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-sm font-semibold rounded-full border border-rose-100">แจ้งเตือนสต๊อก ({criticalAlerts.length})</span>
                            <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-sm font-semibold rounded-full border border-amber-100">ไม่เคลื่อนไหว ({inactiveAlerts.length})</span>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Critical Alerts */}
                            <div className="space-y-3">
                                <p className="text-[11px] font-bold uppercase tracking-widest text-rose-500/60 mb-3">วิกฤต / สต๊อกต่ำ</p>
                                {criticalAlerts.length > 0 ? (
                                    criticalAlerts.slice(0, alertPageSize).map((alert, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 bg-rose-50/40 rounded-2xl border border-rose-100 group hover:bg-rose-50 transition-all shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                                                <div>
                                                    <p className="text-base font-semibold text-gray-800">{alert.name}</p>
                                                    <p className="text-sm font-semibold text-rose-600 mt-1">
                                                        {alert.stock === 0 ? 'สต๊อกหมด (0)' : `สต๊อกเหลือ ${alert.stock} (ต่ำกว่าจุดสั่งซื้อ)`}
                                                    </p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => alert.stock === 0 ? setView('track-order') : navigate('/premiums/receive')}
                                                className="px-4 py-2 bg-rose-600 text-base font-semibold text-white rounded-xl hover:bg-rose-700 transition-all shadow-md shadow-rose-200"
                                            >
                                                {alert.stock === 0 ? 'ติดตามใบสั่งซื้อ' : 'สั่งซื้อด่วน'}
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <p className="text-sm font-semibold text-gray-400">ไม่มีรายการแจ้งเตือนวิกฤต</p>
                                    </div>
                                )}
                            </div>

                            {/* Inactive Items Alerts */}
                            <div className="space-y-3">
                                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-500/60 mb-3">สินค้าไม่เคลื่อนไหว (&gt; 90 วัน)</p>
                                {inactiveAlerts.length > 0 ? (
                                    inactiveAlerts.slice(0, alertPageSize).map((alert, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100 group hover:bg-amber-50 transition-all shadow-sm">
                                            <div className="flex items-center gap-4">
                                                <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                                                <div>
                                                    <p className="text-base font-semibold text-gray-800">{alert.name}</p>
                                                    <p className="text-sm font-semibold text-amber-600 mt-1">
                                                        นิ่งมาแล้ว {getDaysSince(alert.lastMovementDate)} วัน <span className="mx-1 opacity-20">|</span> ล่าสุด: {alert.lastMovementDate}
                                                    </p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => navigate('/premiums/depreciation')}
                                                className="px-4 py-2 bg-amber-500 text-base font-semibold text-white rounded-xl hover:bg-amber-600 transition-all shadow-md shadow-amber-200"
                                            >
                                                จัดการสินค้า
                                            </button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <p className="text-sm font-semibold text-gray-400">ไม่มีรายการสินค้าไม่เคลื่อนไหว</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-8 p-6 bg-[#0f172a] rounded-3xl text-white flex items-center justify-between shadow-2xl shadow-slate-200 border border-slate-800 group overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/20 transition-all" />
                            <div className="flex items-center gap-6 relative z-10">
                                <div className="p-4 bg-slate-800 rounded-2xl text-orange-400 shadow-inner border border-slate-700">
                                    <TbTrendingDown size={32} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-400 mb-1.5">วิเคราะห์ความคุ้มค่า</p>
                                    <p className="text-xl font-semibold text-white">สต๊อกนิ่ง/เสื่อมสภาพ <span className="text-orange-500 ml-3 text-2xl font-bold">฿{inactiveAlerts.reduce((sum, item) => sum + (item.stock * item.sellPrice), 0).toLocaleString()}</span></p>
                                </div>
                            </div>
                            <button onClick={() => setView('management')} className="px-8 py-3.5 bg-orange-600 hover:bg-orange-700 rounded-2xl text-base font-semibold transition-all shadow-xl shadow-orange-900/40 active:scale-95 relative z-10">
                                จัดการสินค้า
                            </button>
                        </div>
                    </div>
                </div>

                {/* Main Table Card - True Full Width */}
                <section className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-8 py-6 border-b border-gray-50 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <h3 className="text-xl font-bold text-gray-800">รายการสต๊อกปัจจุบัน</h3>
                            <div className="h-4 w-px bg-gray-200 hidden xl:block" />
                            <label className="flex items-center gap-2 cursor-pointer group bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 hover:bg-white transition-all shadow-inner">
                                <input type="checkbox" checked={showDiscontinued} onChange={(e) => setShowDiscontinued(e.target.checked)} className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500/20" />
                                <span className="text-base font-semibold text-gray-500">แสดงสินค้าเลิกผลิต</span>
                            </label>
                        </div>
                        
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 shadow-sm">
                                <span className="text-base font-semibold text-gray-500">แสดง</span>
                                <select 
                                    className="bg-transparent text-base font-semibold text-orange-600 outline-none cursor-pointer"
                                    value={pageSize}
                                    onChange={(e) => setPageSize(Number(e.target.value))}
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                    <option value={100}>100</option>
                                </select>
                                <span className="text-base font-semibold text-gray-500">รายการ</span>
                            </div>
                            <div className="relative group w-full md:w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า, ชื่อรายการ..."
                                    className="text-base font-semibold w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-50 outline-none shadow-sm transition-all"
                                />
                            </div>
                            <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 shadow-inner shrink-0">
                                <button onClick={handleExport} className="p-2 hover:bg-white hover:shadow-sm rounded-md text-gray-500 hover:text-emerald-600 transition-all active:scale-90" title="Export Excel"><TbDownload size={20} /></button>
                                <div className="w-px h-4 bg-gray-300 mx-1" />
                                <button className="p-2 hover:bg-white hover:shadow-sm rounded-md text-gray-500 hover:text-blue-600 transition-all active:scale-90" title="Print Report"><TbPrinter size={20} /></button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50/50 text-gray-400 text-[11px] font-bold uppercase tracking-wider border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-5 border-r border-gray-100">รหัส</th>
                                    <th className="px-6 py-5 border-r border-gray-100">รายการสินค้า</th>
                                    <th className="px-6 py-5 border-r border-gray-100">ประเภท</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">คงเหลือ</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">ค้างจ่าย</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">จอง</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">ทุน/หน่วย</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">ราคาขาย</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">มูลค่ารวม</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-center">อัปเดตล่าสุด</th>
                                    <th className="px-6 py-5 text-center">สถานะสต๊อก</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm font-semibold">
                                {filteredItems.slice(0, pageSize).map((item) => (
                                    <tr key={item.id} className="hover:bg-orange-50/50 transition-all group cursor-pointer border-b border-gray-50 last:border-0">
                                        <td className="px-6 py-6 text-sm font-semibold text-orange-600 group-hover:underline">{item.code}</td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-semibold text-gray-800 mb-1.5">{item.name}</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded border border-gray-200">สัญญา: {item.contractNo}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={`px-4 py-1.5 rounded-full text-sm font-semibold border shadow-sm ${item.category === 'ของแถม' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-right text-sm font-semibold text-gray-900">{item.stock}</td>
                                        <td className="px-6 py-6 text-right text-sm font-semibold text-red-500">{item.pendingQty}</td>
                                        <td className="px-6 py-6 text-right text-sm font-semibold text-gray-400">{item.reservedQty}</td>
                                        <td className="px-6 py-6 text-right border-r border-gray-100">
                                            <div className="flex flex-col items-end gap-0.5">
                                                <span className="text-sm font-semibold text-gray-400">ทุน</span>
                                                <span className="text-sm font-semibold text-gray-600">{item.unitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-right border-r border-gray-100">
                                            <div className="flex flex-col items-end gap-0.5">
                                                <span className="text-sm font-semibold text-emerald-500">ขาย</span>
                                                <span className="text-sm font-semibold text-emerald-600">{item.sellPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-right border-r border-gray-100">
                                            <span className={`text-sm font-semibold ${ item.stock === 0 ? 'text-gray-300' : 'text-orange-600' }`}>
                                                {(item.stock * item.sellPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-center border-r border-gray-100">
                                            <span className="text-sm font-semibold text-gray-400">{item.lastMovementDate}</span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {/* Status Dropdown */}
                                            {(() => {
                                                const cfg = (STATUS_CONFIG[item.recommendation] ?? STATUS_CONFIG['normal'])!;
                                                return (
                                                    <div className="relative inline-flex items-center">
                                                        <span className={`absolute left-2.5 w-2 h-2 rounded-full ${cfg.dot} pointer-events-none z-10`} />
                                                        <select
                                                            value={item.recommendation}
                                                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            className={`pl-7 pr-6 py-1.5 rounded-full text-sm font-semibold border appearance-none cursor-pointer outline-none transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-80`}
                                                        >
                                                            <option value="should_order">เติมสต๊อก</option>
                                                            <option value="normal">ปกติ</option>
                                                            <option value="discontinued">เลิกผลิต</option>
                                                        </select>
                                                    </div>
                                                );
                                            })()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Table Footer Summary - High Density & Premium */}
                    {/* Table Footer Summary - Balanced Visibility */}
                    <div className="bg-[#0f172a] px-10 py-8 flex items-center justify-between text-white border-t border-slate-800 rounded-b-[32px]">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1.5">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">รายการทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black text-white">{filteredItems.length}</span>
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">SKU</span>
                                </div>
                            </div>
                            <div className="w-px h-12 bg-slate-800" />
                            <div className="flex flex-col gap-1.5">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">จำนวนสต๊อกรวม</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black text-orange-500">{filteredItems.reduce((s, i) => s + i.stock, 0)}</span>
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">ชิ้น</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">มูลค่ารวม (ราคาขาย)</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-black text-orange-500">
                                    {filteredItems.reduce((s, i) => s + (i.stock * i.sellPrice), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                                </span>
                                <span className="text-xl font-bold text-orange-600">฿</span>
                            </div>
                        </div>
                    </div>
                </section>
                <div className="pb-10" />
            </div>
        );
    }

    if (view === 'front-sale') {
        return <ProductSalesPage onBack={() => {
            setSearchParams({});
            setView('dashboard');
        }} />;
    }

    if (view === 'management') {
        return <ProductManagementPage onBack={() => {
            setSearchParams({});
            setView('dashboard');
        }} />;
    }

    if (view === 'track-order') {
        return <OrderTrackingPage onBack={() => {
            setSearchParams({});
            setView('dashboard');
        }} />;
    }

    if (view === 'warehouse-status') {
        return <WarehouseStatusPage />;
    }

    // --- SUB-VIEWS (Forms) ---
    return (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between bg-white p-4 border border-gray-300 rounded shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={() => {
                        setSearchParams({});
                        setView('dashboard');
                    }} className="p-2 hover:bg-gray-100 rounded text-gray-500 transition-all"><TbArrowLeft size={24} /></button>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                            {view === 'cut-pending' && 'ตัดจ่ายของแถมค้าง'}
                            {view === 'depreciation' && 'บันทึกค่าเสื่อมสภาพสินค้า'}
                        </h2>
                        <p className="text-sm font-semibold text-gray-400 mt-0.5">Premium Inventory Transaction</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => {
                        setSearchParams({});
                        setView('dashboard');
                    }} className="px-6 py-2 bg-white border border-gray-300 text-gray-500 rounded text-base font-semibold hover:bg-gray-50">ยกเลิก</button>
                    <button 
                        onClick={() => handleAction('บันทึกรายการ', () => {
                            // Example of using setItems to update stock
                            const currentForm = view === 'cut-pending' ? cutForm : depreciationForm;
                            setItems(prev => prev.map(item => {
                                if (item.code === (currentForm as any).itemCode) {
                                    return { ...item, stock: Math.max(0, item.stock - (currentForm as any).qty) };
                                }
                                return item;
                            }));
                        })}
                        className="flex items-center gap-2 px-8 py-2 bg-orange-600 text-white rounded text-base font-semibold hover:bg-orange-700 shadow-md"
                    >
                        <TbCheck size={20} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-300 rounded shadow-sm overflow-hidden p-8">
                {view === 'cut-pending' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <FormInput label="รหัสสินค้า" value={cutForm.itemCode} onChange={(e:any) => setCutForm({...cutForm, itemCode: e.target.value})} icon={TbBox} placeholder="ระบุรหัสสินค้าที่ต้องการตัดจ่าย" />
                        <FormInput label="จำนวน" value={cutForm.qty} type="number" onChange={(e:any) => setCutForm({...cutForm, qty: parseInt(e.target.value)})} icon={TbPlus} />
                        <FormInput label="เลขที่สัญญา" value={cutForm.contractNo} onChange={(e:any) => setCutForm({...cutForm, contractNo: e.target.value})} icon={TbFileText} placeholder="อ้างอิงใบสัญญาขาย" />
                        <FormInput label="PORT" value={cutForm.port} onChange={(e:any) => setCutForm({...cutForm, port: e.target.value})} icon={TbHistory} placeholder="ระบุ PORT การจัดส่ง" />
                    </div>
                )}

                {view === 'depreciation' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <FormInput label="รหัสสินค้า" value={depreciationForm.itemCode} onChange={(e:any) => setDepreciationForm({...depreciationForm, itemCode: e.target.value})} icon={TbBox} />
                        <FormInput label="จำนวนสินค้า" value={depreciationForm.qty} type="number" onChange={(e:any) => setDepreciationForm({...depreciationForm, qty: parseInt(e.target.value)})} icon={TbPlus} />
                        <FormInput label="อัตราค่าเสื่อม (%)" value={depreciationForm.rate} type="number" onChange={(e:any) => setDepreciationForm({...depreciationForm, rate: parseFloat(e.target.value)})} icon={TbTrendingDown} />
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-base font-semibold text-gray-500">เหตุผลการปรับปรุง</label>
                            <textarea className="text-base font-semibold w-full p-4 border border-gray-300 rounded h-32 focus:border-orange-500 outline-none shadow-sm" placeholder="ระบุเหตุผล เช่น สินค้าชำรุดจากการขนส่ง, เก่าเก็บ ฯลฯ" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GiftSpareStockPage;
