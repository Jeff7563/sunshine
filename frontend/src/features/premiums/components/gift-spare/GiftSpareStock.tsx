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
    TbCurrencyDollar, TbHistory,
    TbArrowBackUp
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';   
import ProductSalesPage from '../sales/ProductSalesPage';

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
    port: string;
    contractNo: string;
    isDiscontinued: boolean;
    recommendation: 'should_order' | 'stop_order' | 'normal';
    depreciationRate: number;
    lastMovementDate: string;
}

const initialItems: GiftStockItem[] = [
    { id: 1, code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', category: 'ของแถม', stock: 4, pendingQty: 8, reservedQty: 3, unitPrice: 950, port: 'PORT-A', contractNo: 'CN-2604-1001', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 10, lastMovementDate: '2024-04-28' },
    { id: 2, code: 'GF-0002', name: 'เสื้อกันฝน', category: 'ของแถม', stock: 30, pendingQty: 2, reservedQty: 0, unitPrice: 180, port: 'PORT-A', contractNo: 'CN-2604-1002', isDiscontinued: false, recommendation: 'normal', depreciationRate: 5, lastMovementDate: '2024-04-25' },
    { id: 3, code: 'SP-1201', name: 'ผ้าเบรกหน้า', category: 'อะไหล่', stock: 10, pendingQty: 5, reservedQty: 4, unitPrice: 420, port: 'PORT-B', contractNo: 'CN-2604-1003', isDiscontinued: true, recommendation: 'stop_order', depreciationRate: 20, lastMovementDate: '2023-12-15' },
    { id: 4, code: 'SP-2340', name: 'แบตเตอรี่ 5A', category: 'อะไหล่', stock: 0, pendingQty: 7, reservedQty: 1, unitPrice: 1250, port: 'PORT-C', contractNo: 'CN-2604-1004', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 15, lastMovementDate: '2024-04-10' },
    { id: 5, code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, pendingQty: 0, reservedQty: 0, unitPrice: 2450, port: 'PORT-D', contractNo: 'CN-2604-1005', isDiscontinued: false, recommendation: 'normal', depreciationRate: 50, lastMovementDate: '2023-05-20' },
];

interface MovementRecord {
    id: number;
    date: string;
    type: 'receive' | 'sale' | 'backlog' | 'return';
    item: string;
    qty: number;
    user: string;
}

const mockMovements: MovementRecord[] = [
    { id: 1, date: '2024-04-28 10:45', type: 'receive', item: 'หมวกกันน็อกเต็มใบ', qty: 20, user: 'รุ่งนภา' },
    { id: 2, date: '2024-04-28 09:30', type: 'sale', item: 'เสื้อกันฝน', qty: -2, user: 'สมชาย' },
    { id: 3, date: '2024-04-27 15:20', type: 'backlog', item: 'แบตเตอรี่ 5A', qty: -1, user: 'วิภาวี' },
    { id: 4, date: '2024-04-27 14:10', type: 'return', item: 'ผ้าเบรกหน้า', qty: 1, user: 'รุ่งนภา' },
    { id: 5, date: '2024-04-27 11:00', type: 'receive', item: 'น้ำมันเครื่อง 0.8L', qty: 48, user: 'สมชาย' },
];

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialView = (searchParams.get('view') as any) || 'dashboard';
    const [view, setView] = useState<'dashboard' | 'cut-pending' | 'front-sale' | 'depreciation' | 'import'>(initialView);
    const [items, setItems] = useState<GiftStockItem[]>(initialItems);
    const [search, setSearch] = useState('');
    const [showDiscontinued, setShowDiscontinued] = useState(true);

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

    const filteredItems = useMemo(() => {
        const term = search.trim().toLowerCase();
        let list = items;
        if (!showDiscontinued) {
            list = list.filter(item => !item.isDiscontinued);
        }
        if (!term) return list;
        return list.filter((item) => item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
    }, [items, search, showDiscontinued]);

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
            confirmButtonColor: '#ea580c',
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
        <div className="space-y-2 flex-1 min-w-[240px]">
            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide ml-1">{label}</label>
            <div className="relative group">
                <input 
                    type={type} 
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="w-full pl-4 pr-4 py-3 bg-white text-gray-800 border border-gray-300 rounded shadow-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-sm"
                />
                {Icon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-orange-500 transition-colors">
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
                        <h2 className="text-xl font-bold text-gray-800 tracking-normal">บันทึกด่วน</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {[
                            { label: 'รับสินค้าเข้า', icon: TbTruckDelivery, desc: 'บันทึกรับของแถมใหม่', color: 'bg-white border-gray-200 text-orange-600', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/receive') },
                            { label: 'ตัดของแถมค้าง', icon: TbPlus, desc: 'จ่ายของตามสัญญา/Port', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/backlog') },
                            { label: 'ขายของหน้าร้าน', icon: TbCurrencyDollar, desc: 'ขายปลีกตัดสต๊อกทันที', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('front-sale') },
                            { label: 'บันทึกค่าเสื่อม', icon: TbTrendingDown, desc: 'ปรับลดมูลค่าสินค้าชำรุด', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/depreciation') },
                            { label: 'รับคืนสินค้า', icon: TbArrowBackUp, desc: 'รับคืนจากลูกค้า/เปลี่ยน', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/return-exchange') },
                        ].map((act, i) => (
                            <button 
                                key={i} 
                                onClick={act.action} 
                                className={`flex flex-col gap-3 p-5 border ${act.color} rounded-xl shadow-sm ${act.hover} transition-all group relative overflow-hidden active:scale-95`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-100 group-hover:bg-white transition-all shadow-inner">
                                        <act.icon size={24} />
                                    </div>
                                    <h4 className="font-semibold text-base tracking-normal">{act.label}</h4>
                                </div>
                                <p className="text-[11px] opacity-60 font-semibold uppercase tracking-widest">{act.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Table Card - True Full Width */}
                <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-gray-100 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <h3 className="text-lg font-bold text-gray-800 tracking-normal">รายการสต๊อกปัจจุบัน</h3>
                            <div className="h-4 w-px bg-gray-200 hidden xl:block" />
                            <label className="flex items-center gap-2 cursor-pointer group bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 hover:bg-white transition-all shadow-inner">
                                <input type="checkbox" checked={showDiscontinued} onChange={(e) => setShowDiscontinued(e.target.checked)} className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500/20" />
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">แสดงสินค้าเลิกผลิต</span>
                            </label>
                        </div>
                        
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-96">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า, ชื่อรายการ..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-50 outline-none text-sm font-semibold shadow-sm transition-all tracking-wide"
                                />
                            </div>
                            <div className="flex items-center bg-gray-100 rounded-lg p-1 border border-gray-200 shadow-inner">
                                <button onClick={handleExport} className="p-2 hover:bg-white hover:shadow-sm rounded-md text-gray-500 hover:text-emerald-600 transition-all active:scale-90" title="Export Excel"><TbDownload size={20} /></button>
                                <div className="w-px h-4 bg-gray-300 mx-1" />
                                <button className="p-2 hover:bg-white hover:shadow-sm rounded-md text-gray-500 hover:text-blue-600 transition-all active:scale-90" title="Print Report"><TbPrinter size={20} /></button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-gray-600 text-xs font-bold uppercase tracking-widest border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-5 border-r border-gray-100">รหัส</th>
                                    <th className="px-6 py-5 border-r border-gray-100">รายการสินค้า</th>
                                    <th className="px-6 py-5 border-r border-gray-100">ประเภท</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">คงเหลือ</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">ค้างจ่าย</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">จอง</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-right">ราคาหน่วย</th>
                                    <th className="px-6 py-5 border-r border-gray-100 text-center">อัปเดตล่าสุด</th>
                                    <th className="px-6 py-5 text-center">สถานะสต๊อก</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm font-medium">
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-orange-50/50 transition-all group cursor-pointer border-b border-gray-50 last:border-0">
                                        <td className="px-6 py-6 font-bold text-orange-600 text-base group-hover:underline tracking-wide">{item.code}</td>
                                        <td className="px-6 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800 text-base tracking-normal leading-none mb-1.5">{item.name}</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded border border-gray-200">PORT: {item.port}</span>
                                                    <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded border border-gray-200">สัญญา: {item.contractNo}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase border shadow-sm tracking-widest ${item.category === 'ของแถม' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 text-right font-bold text-gray-900 text-lg tracking-wide">{item.stock}</td>
                                        <td className="px-6 py-6 text-right font-bold text-red-500 text-base tracking-wide">{item.pendingQty}</td>
                                        <td className="px-6 py-6 text-right font-bold text-gray-400 text-base tracking-wide">{item.reservedQty}</td>
                                        <td className="px-6 py-6 text-right font-bold text-gray-800 text-lg tracking-wide">{item.unitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                                        <td className="px-6 py-6 text-center border-r border-gray-100">
                                            <span className="text-[11px] font-semibold text-gray-400 tracking-widest">{item.lastMovementDate}</span>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                {item.isDiscontinued && <span className="px-4 py-1.5 bg-red-50 text-red-600 border border-red-100 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">เลิกผลิต</span>}
                                                {item.recommendation === 'should_order' && <span className="px-4 py-1.5 bg-green-50 text-green-600 border border-green-100 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">ควรเติมสต๊อก</span>}
                                                {!item.isDiscontinued && item.recommendation === 'normal' && <span className="px-4 py-1.5 bg-gray-50 text-gray-400 border border-gray-100 rounded-full text-[10px] font-bold uppercase tracking-widest">ปกติ</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Table Footer Summary - High Density & Premium */}
                    {/* Table Footer Summary - Balanced Visibility */}
                    <div className="bg-[#0f172a] px-10 py-6 flex items-center justify-between text-white border-t border-slate-800">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">รายการทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold tracking-normal text-white">{filteredItems.length}</span>
                                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-0.5">SKU</span>
                                </div>
                            </div>
                            <div className="w-px h-10 bg-slate-800" />
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">จำนวนสต๊อกรวม</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold tracking-normal text-orange-500">{filteredItems.reduce((s, i) => s + i.stock, 0)}</span>
                                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-0.5">ชิ้น</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">มูลค่าสต๊อกรวมทั้งหมด</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-bold text-orange-400 tracking-normal">
                                    {filteredItems.reduce((s, i) => s + (i.stock * i.unitPrice), 0).toLocaleString()}
                                </span>
                                <span className="text-lg font-bold text-orange-600">฿</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Small Reports Section: Movements & Alerts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-10">
                    {/* Activity Log / Movement Report */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                            <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest flex items-center gap-2">
                                <TbHistory size={18} className="text-orange-600" /> การเคลื่อนไหวล่าสุด
                            </h3>
                            <button className="text-[10px] font-bold text-gray-400 hover:text-orange-600 uppercase tracking-widest">ดูประวัติทั้งหมด</button>
                        </div>
                        <div className="divide-y divide-gray-50 max-h-[400px] overflow-y-auto">
                            {mockMovements.map((m) => (
                                <div key={m.id} className="px-6 py-5 flex items-center justify-between hover:bg-gray-50/50 transition-all group border-b border-gray-50 last:border-0">
                                    <div className="flex items-center gap-5">
                                        <div className={`p-3 rounded-xl shadow-sm ${
                                            m.type === 'receive' ? 'bg-emerald-50 text-emerald-600' :
                                            m.type === 'sale' ? 'bg-orange-50 text-orange-600' :
                                            m.type === 'backlog' ? 'bg-blue-50 text-blue-600' :
                                            'bg-purple-50 text-purple-600'
                                        }`}>
                                            {m.type === 'receive' && <TbTruckDelivery size={20} />}
                                            {m.type === 'sale' && <TbCurrencyDollar size={20} />}
                                            {m.type === 'backlog' && <TbFileText size={20} />}
                                            {m.type === 'return' && <TbArrowBackUp size={20} />}
                                        </div>
                                        <div>
                                            <p className="text-base font-black text-gray-800 tracking-tight">{m.item}</p>
                                            <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest mt-1">
                                                {m.type === 'receive' ? 'รับเข้า (GR)' : 
                                                 m.type === 'sale' ? 'ขายหน้าร้าน' : 
                                                 m.type === 'backlog' ? 'ตัดค้างของแถม' : 'รับคืน/เปลี่ยน'}
                                                <span className="mx-2 text-gray-200">|</span>
                                                {m.date}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-xl font-black ${m.qty > 0 ? 'text-emerald-500' : 'text-rose-500'} tracking-tighter`}>
                                            {m.qty > 0 ? `+${m.qty}` : m.qty}
                                        </p>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">โดย: {m.user}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                     {/* Stock Alerts & Inactive Items */}
                     <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                         <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                             <h3 className="text-sm font-black text-gray-700 uppercase tracking-widest flex items-center gap-2">
                                 <TbBox size={18} className="text-rose-600" /> การแจ้งเตือน & วิเคราะห์สต๊อก
                             </h3>
                             <div className="flex gap-2">
                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 text-[10px] font-black rounded-full border border-rose-100 uppercase tracking-tighter">Stock Alert</span>
                                <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[10px] font-black rounded-full border border-amber-100 uppercase tracking-tighter">Inactive</span>
                             </div>
                         </div>
                         <div className="p-6 space-y-4">
                             {/* Critical Alerts */}
                             <div className="space-y-3">
                                 <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">วิกฤต / สต๊อกต่ำ</p>
                                 {[
                                     { item: 'แบตเตอรี่ 5A', reason: 'สต๊อกหมด (0)', action: 'ติดตามใบสั่งซื้อ', color: 'rose' },
                                     { item: 'หมวกกันน็อกเต็มใบ', reason: 'สต๊อกเหลือ 4 (ต่ำกว่าจุดสั่งซื้อ)', action: 'สั่งซื้อด่วน', color: 'rose' },
                                 ].map((alert, i) => (
                                     <div key={i} className="flex items-center justify-between p-4 bg-rose-50/40 rounded-2xl border border-rose-100 group hover:bg-rose-50 transition-all shadow-sm">
                                         <div className="flex items-center gap-4">
                                             <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
                                             <div>
                                                 <p className="text-base font-black text-gray-800 tracking-tight">{alert.item}</p>
                                                 <p className="text-[11px] text-rose-600 font-black uppercase mt-1 tracking-tight">{alert.reason}</p>
                                             </div>
                                         </div>
                                         <button className="px-4 py-2 bg-rose-600 text-[10px] font-black text-white rounded-xl hover:bg-rose-700 transition-all uppercase tracking-widest shadow-md shadow-rose-200">
                                             {alert.action}
                                         </button>
                                     </div>
                                 ))}
                             </div>
 
                             {/* Inactive Items Alerts */}
                             <div className="pt-6 space-y-3">
                                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">สินค้าไม่เคลื่อนไหว (&gt; 90 วัน)</p>
                                 {[
                                     { item: 'โช้คอัพหลัง (ตกรุ่น)', date: '2023-05-20', days: '344 วัน', action: 'ทำเรื่องตัดค่าเสื่อม', color: 'amber' },
                                     { item: 'ผ้าเบรกหน้า', date: '2023-12-15', days: '135 วัน', action: 'จัดรายการโปรโมชัน', color: 'amber' },
                                 ].map((alert, i) => (
                                     <div key={i} className="flex items-center justify-between p-4 bg-amber-50/40 rounded-2xl border border-amber-100 group hover:bg-amber-50 transition-all shadow-sm">
                                         <div className="flex items-center gap-4">
                                             <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]" />
                                             <div>
                                                 <p className="text-base font-black text-gray-800 tracking-tight">{alert.item}</p>
                                                 <p className="text-[11px] text-amber-600 font-black uppercase mt-1 tracking-tight">นิ่งมาแล้ว {alert.days} <span className="mx-1 opacity-20">|</span> ล่าสุด: {alert.date}</p>
                                             </div>
                                         </div>
                                         <button className="px-4 py-2 bg-amber-500 text-[10px] font-black text-white rounded-xl hover:bg-amber-600 transition-all uppercase tracking-widest shadow-md shadow-amber-200">
                                             {alert.action}
                                         </button>
                                     </div>
                                 ))}
                             </div>
 
                             <div className="mt-8 p-6 bg-[#0f172a] rounded-3xl text-white flex items-center justify-between shadow-2xl shadow-slate-200 border border-slate-800 group overflow-hidden relative">
                                 <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-orange-500/20 transition-all" />
                                 <div className="flex items-center gap-6 relative z-10">
                                     <div className="p-4 bg-slate-800 rounded-2xl text-orange-400 shadow-inner border border-slate-700">
                                         <TbTrendingDown size={32} />
                                     </div>
                                     <div>
                                         <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Stock Optimization</p>
                                         <p className="text-2xl font-bold text-white tracking-normal">Dead Stock <span className="text-orange-500 ml-3 text-3xl italic">฿45,200</span></p>
                                     </div>
                                 </div>
                                 <button onClick={() => navigate('/premiums/depreciation')} className="px-8 py-3.5 bg-orange-600 hover:bg-orange-700 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all shadow-xl shadow-orange-900/40 active:scale-95 relative z-10">
                                     จัดการสินค้า
                                 </button>
                             </div>
                         </div>
                     </div>
                </div>
            </div>
        );
    }

    if (view === 'front-sale') {
        return <ProductSalesPage onBack={() => {
            setSearchParams({});
            setView('dashboard');
        }} />;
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
                        <h2 className="text-xl font-bold text-gray-800 tracking-normal">
                            {view === 'cut-pending' && 'ตัดจ่ายของแถมค้าง'}
                            {view === 'depreciation' && 'บันทึกค่าเสื่อมสภาพสินค้า'}
                        </h2>
                        <p className="text-xs text-gray-400 font-semibold uppercase tracking-widest mt-0.5">Premium Inventory Transaction</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => {
                        setSearchParams({});
                        setView('dashboard');
                    }} className="px-6 py-2 bg-white border border-gray-300 text-gray-500 rounded font-bold hover:bg-gray-50 text-sm">ยกเลิก</button>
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
                        className="flex items-center gap-2 px-8 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 shadow-md text-sm"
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
                            <label className="text-sm font-bold text-gray-500 uppercase tracking-wide">เหตุผลการปรับปรุง</label>
                            <textarea className="w-full p-4 border border-gray-300 rounded text-sm h-32 focus:border-orange-500 outline-none shadow-sm" placeholder="ระบุเหตุผล เช่น สินค้าชำรุดจากการขนส่ง, เก่าเก็บ ฯลฯ" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GiftSpareStockPage;
