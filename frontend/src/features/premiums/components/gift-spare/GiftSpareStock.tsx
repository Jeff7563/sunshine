/**
 * หน้า "สต๊อกของแถม + อะไหล่" (Gift & Spare Parts Stock Dashboard)
 * ทำหน้าที่:
 * 1. แสดงรายการสินค้าคงเหลือทั้งหมดแบบ Real-time (Full Width Dashboard)
 * 2. จัดการธุรกรรมด่วน: ตัดค้างของแถม, ขายหน้าร้าน, และบันทึกค่าเสื่อมสภาพ
 * 3. แจ้งเตือนรายการสินค้าสต๊อกต่ำหรือต้องสั่งซื้อเพิ่ม (Refill Alerts)
 * 4. ส่งออกข้อมูล (Export) เป็นไฟล์ Excel/CSV เพื่อการทำรายงาน
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    TbBox, TbPackage, TbTruckDelivery, TbExchange, TbTrendingDown, 
    TbPlus, TbSearch, TbFileText, TbPrinter, TbDownload, TbTools,
    TbArrowLeft, TbCheck, TbX, TbInfoCircle, TbCalendar, TbUser,
    TbSettings, TbCurrencyDollar, TbHistory, TbArrowUp, TbArrowDown,
    TbLayoutDashboard
} from 'react-icons/tb';
import { FaGift, FaArrowUp, FaArrowDown, FaBoxOpen, FaCashRegister, FaFileContract, FaExchangeAlt } from 'react-icons/fa';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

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
}

const initialItems: GiftStockItem[] = [
    { id: 1, code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', category: 'ของแถม', stock: 4, pendingQty: 8, reservedQty: 3, unitPrice: 950, port: 'PORT-A', contractNo: 'CN-2604-1001', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 10 },
    { id: 2, code: 'GF-0002', name: 'เสื้อกันฝน', category: 'ของแถม', stock: 30, pendingQty: 2, reservedQty: 0, unitPrice: 180, port: 'PORT-A', contractNo: 'CN-2604-1002', isDiscontinued: false, recommendation: 'normal', depreciationRate: 5 },
    { id: 3, code: 'SP-1201', name: 'ผ้าเบรกหน้า', category: 'อะไหล่', stock: 10, pendingQty: 5, reservedQty: 4, unitPrice: 420, port: 'PORT-B', contractNo: 'CN-2604-1003', isDiscontinued: true, recommendation: 'stop_order', depreciationRate: 20 },
    { id: 4, code: 'SP-2340', name: 'แบตเตอรี่ 5A', category: 'อะไหล่', stock: 0, pendingQty: 7, reservedQty: 1, unitPrice: 1250, port: 'PORT-C', contractNo: 'CN-2604-1004', isDiscontinued: false, recommendation: 'should_order', depreciationRate: 15 },
];

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [view, setView] = useState<'dashboard' | 'cut-pending' | 'front-sale' | 'depreciation' | 'import'>('dashboard');
    const [items, setItems] = useState<GiftStockItem[]>(initialItems);
    const [search, setSearch] = useState('');
    const [showDiscontinued, setShowDiscontinued] = useState(true);

    // Form States
    const [cutForm, setCutForm] = useState({ itemCode: '', qty: 1, contractNo: '', port: '' });
    const [saleForm, setSaleForm] = useState({ itemCode: '', qty: 1, sellPrice: 0 });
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
            <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
            <div className="relative group">
                <input 
                    type={type} 
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    className="w-full pl-5 pr-5 py-4 bg-white text-gray-800 border border-gray-100 rounded-2xl text-base font-bold shadow-sm focus:ring-8 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all"
                />
                {Icon && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-gray-300 group-hover:text-primary-500 transition-colors">
                        <Icon size={20} />
                    </div>
                )}
            </div>
        </div>
    );

    // --- VIEW: DASHBOARD (FULL WIDTH) ---
    if (view === 'dashboard') {
        return (
            <div className="min-h-screen bg-gray-50/50 -mt-8 -mx-8 px-10 py-10 animate-in fade-in duration-500 space-y-10 w-full overflow-x-hidden">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="p-5 bg-primary-600 text-white rounded-[28px] shadow-2xl shadow-primary-600/30 -rotate-3">
                            <TbLayoutDashboard size={40} />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-gray-800 tracking-tight">สต๊อกของแถม + อะไหล่</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-[0.3em] mt-2 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                                Inventory Control Dashboard • FULL VIEW
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/premiums/receive')} className="flex items-center gap-3 px-8 py-4.5 bg-gray-900 text-white rounded-2xl font-black text-base hover:bg-black transition-all active:scale-95 shadow-2xl shadow-gray-900/20 group">
                            <TbPlus size={24} className="group-hover:rotate-90 transition-transform duration-300" /> รับสินค้าเข้า
                        </button>
                        <button onClick={() => setView('import')} className="p-4.5 bg-white border border-gray-100 text-gray-400 hover:text-indigo-600 rounded-2xl transition-all shadow-sm hover:shadow-lg active:scale-90">
                            <TbArrowUp size={24} />
                        </button>
                    </div>
                </div>

                {/* Quick Actions Grid - Expansive */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                        { label: 'ตัดของแถมค้าง', icon: TbTruckDelivery, desc: 'จ่ายของตามเลขสัญญา/Port', color: 'bg-orange-50 text-orange-600 border-orange-100', shadow: 'shadow-orange-600/10', action: () => setView('cut-pending') },
                        { label: 'ขายของหน้าร้าน', icon: TbCurrencyDollar, desc: 'ขายปลีกและตัดสต๊อกทันที', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', shadow: 'shadow-emerald-600/10', action: () => setView('front-sale') },
                        { label: 'บันทึกค่าเสื่อม', icon: TbTrendingDown, desc: 'ปรับลดมูลค่าสินค้าชำรุด', color: 'bg-rose-50 text-rose-600 border-rose-100', shadow: 'shadow-rose-600/10', action: () => setView('depreciation') },
                        { label: 'โอนย้ายสินค้า', icon: TbExchange, desc: 'โอนระหว่างคลัง/สาขา', color: 'bg-blue-50 text-blue-600 border-blue-100', shadow: 'shadow-blue-600/10', action: () => navigate('/premiums/withdrawal') },
                    ].map((act, i) => (
                        <button key={i} onClick={act.action} className={`text-left rounded-[40px] border ${act.color} p-8 hover:shadow-2xl ${act.shadow} hover:-translate-y-2 transition-all active:scale-95 group relative overflow-hidden`}>
                            <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-125 transition-all duration-700">
                                <act.icon size={120} />
                            </div>
                            <div className="flex items-center gap-5 mb-4">
                                <div className="p-4 bg-white rounded-2xl shadow-sm group-hover:rotate-6 transition-transform">
                                    <act.icon size={26} />
                                </div>
                                <h4 className="font-black text-xl text-gray-800 tracking-tight">{act.label}</h4>
                            </div>
                            <p className="text-sm font-bold opacity-60 leading-relaxed text-gray-500 max-w-[80%]">{act.desc}</p>
                        </button>
                    ))}
                </div>

                {/* Main Table Card - True Full Width */}
                <section className="bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-10 border-b border-gray-50 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                            <div className="w-2.5 h-10 bg-orange-500 rounded-full" />
                            <div>
                                <h3 className="text-2xl font-black text-gray-800">รายการสต๊อกปัจจุบัน</h3>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Real-time Inventory Status</p>
                            </div>
                            <label className="ml-10 flex items-center gap-3 cursor-pointer group bg-gray-50 px-5 py-2.5 rounded-2xl border border-gray-100 hover:bg-white hover:border-orange-200 transition-all">
                                <input type="checkbox" checked={showDiscontinued} onChange={(e) => setShowDiscontinued(e.target.checked)} className="w-5 h-5 text-orange-600 rounded-lg border-gray-300 focus:ring-orange-500/20" />
                                <span className="text-xs font-black text-gray-400 group-hover:text-gray-600 transition-colors uppercase tracking-widest">เลิกผลิต</span>
                            </label>
                        </div>
                        
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-[450px]">
                                <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" size={20} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า, ชื่อรายการ หรือสัญญา..."
                                    className="w-full pl-14 pr-6 py-4 rounded-[20px] border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-orange-500 focus:ring-8 focus:ring-orange-500/5 transition-all outline-none text-base font-bold shadow-inner"
                                />
                            </div>
                            <div className="flex items-center border border-gray-100 rounded-[20px] p-1.5 bg-gray-50/50">
                                <button className="p-3 hover:bg-white hover:shadow-md rounded-xl text-gray-400 hover:text-emerald-600 transition-all active:scale-90" title="Export CSV"><TbDownload size={24} /></button>
                                <div className="w-px h-6 bg-gray-200 mx-1" />
                                <button className="p-3 hover:bg-white hover:shadow-md rounded-xl text-gray-400 hover:text-blue-600 transition-all active:scale-90" title="Print Report"><TbPrinter size={24} /></button>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/40 border-b border-gray-50">
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em]">รหัส</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em]">รายการสินค้า</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em]">ประเภท</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em] text-right">คงเหลือ</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em] text-right">ค้าง</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em] text-right">จอง</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em] text-right">ราคา</th>
                                    <th className="px-10 py-6 text-[12px] font-black text-gray-400 uppercase tracking-[0.25em] text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-primary-50/40 transition-colors group">
                                        <td className="px-10 py-8 font-black text-orange-600 text-base">{item.code}</td>
                                        <td className="px-10 py-8">
                                            <div className="flex flex-col gap-1.5">
                                                <span className="font-black text-gray-800 text-base group-hover:text-orange-900 transition-colors">{item.name}</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md">Port: {item.port}</span>
                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-0.5 rounded-md">สัญญา: {item.contractNo}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-8">
                                            <span className={`px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest border ${item.category === 'ของแถม' ? 'bg-purple-50 text-purple-600 border-purple-100 shadow-sm shadow-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100 shadow-sm shadow-blue-100'}`}>
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-10 py-8 text-right font-black text-gray-900 text-2xl tracking-tighter">{item.stock}</td>
                                        <td className="px-10 py-8 text-right font-black text-rose-500 text-xl tracking-tighter">{item.pendingQty}</td>
                                        <td className="px-10 py-8 text-right font-bold text-gray-400 text-lg tracking-tighter">{item.reservedQty}</td>
                                        <td className="px-10 py-8 text-right font-black text-gray-900 text-lg">{item.unitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                                        <td className="px-10 py-8 text-center">
                                            <div className="flex flex-col items-center gap-2">
                                                {item.isDiscontinued && <span className="px-3 py-1 bg-red-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-600/20">Discontinued</span>}
                                                {item.recommendation === 'should_order' && <span className="px-3 py-1 bg-emerald-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 animate-pulse">Refill Stock</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Table Footer Summary */}
                    <div className="bg-gray-900 px-10 py-6 flex items-center justify-between text-white">
                        <div className="flex items-center gap-10">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">รายการทั้งหมด</span>
                                <span className="text-xl font-black">{filteredItems.length} SKU</span>
                            </div>
                            <div className="w-px h-8 bg-gray-800" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">จำนวนสต๊อกรวม</span>
                                <span className="text-xl font-black text-orange-500">{filteredItems.reduce((s, i) => s + i.stock, 0).toLocaleString()} ชิ้น</span>
                            </div>
                        </div>
                        <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em]">Inventory Reporting System • Optimized View</p>
                    </div>
                </section>
            </div>
        );
    }

    // --- VIEW: FULL SCREEN ACTION ENTRY ---
    const viewTitle = {
        'cut-pending': 'ตัดของแถมค้างส่ง (Pending Clearance)',
        'front-sale': 'ขายสินค้าหน้าร้าน (Quick POS)',
        'depreciation': 'บันทึกค่าเสื่อมสภาพ (Depreciation)',
        'import': 'นำเข้าข้อมูลสินค้า (Bulk Import)'
    }[view as string] || 'จัดการสต๊อก';

    return (
        <div className="min-h-screen bg-gray-50/50 -mt-8 -mx-8 px-10 py-10 animate-in slide-in-from-bottom-8 duration-700 w-full overflow-hidden">
            {/* Full Width Top Bar */}
            <div className="mb-10 flex items-center justify-between bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                <div className="flex items-center gap-6">
                    <button onClick={() => setView('dashboard')} className="p-4 bg-gray-50 border border-gray-100 text-gray-400 hover:text-orange-600 hover:bg-white hover:shadow-md rounded-2xl transition-all active:scale-90">
                        <TbArrowLeft size={30} />
                    </button>
                    <div className="h-12 w-px bg-gray-100" />
                    <div>
                        <h2 className="text-3xl font-black text-gray-800 tracking-tight">{viewTitle}</h2>
                        <div className="flex items-center gap-3 mt-1.5">
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest rounded">Inventory Task</span>
                            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">ระบุข้อมูลเพื่ออัปเดตระบบสต๊อกแบบ Real-time</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={() => setView('dashboard')} className="px-8 py-4 bg-white border border-gray-100 text-gray-500 rounded-2xl text-sm font-bold hover:bg-rose-50 hover:text-rose-600 transition-all shadow-sm">
                        ยกเลิกรายการ
                    </button>
                    <button className="p-4 bg-white border border-gray-100 text-gray-400 hover:text-orange-600 rounded-2xl transition-all">
                        <TbSettings size={26} className="animate-spin-slow" />
                    </button>
                </div>
            </div>

            {/* Expansive Form Container */}
            <div className="bg-white rounded-[56px] border border-gray-100 shadow-2xl shadow-orange-900/5 overflow-hidden flex flex-col min-h-[600px]">
                <div className="p-16 flex-1">
                    {view === 'cut-pending' && (
                        <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
                                <FormInput label="รหัสสินค้า" placeholder="ระบุรหัสสินค้า..." icon={TbSearch} value={cutForm.itemCode} onChange={(e:any) => setCutForm({...cutForm, itemCode: e.target.value})} />
                                <FormInput label="จำนวนที่ตัด" type="number" value={cutForm.qty} onChange={(e:any) => setCutForm({...cutForm, qty: e.target.value})} />
                                <FormInput label="เลขที่สัญญา" placeholder="ระบุเลขที่สัญญา..." icon={TbFileText} value={cutForm.contractNo} onChange={(e:any) => setCutForm({...cutForm, contractNo: e.target.value})} />
                                <FormInput label="Port / ท่าเรือ" placeholder="ระบุสถานที่..." icon={TbTruckDelivery} value={cutForm.port} onChange={(e:any) => setCutForm({...cutForm, port: e.target.value})} />
                            </div>
                            
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-10 border-t border-gray-50">
                                <div className="space-y-4">
                                    <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                        <TbInfoCircle className="text-blue-500" /> ข้อมูลอ้างอิงเพิ่มเติม
                                    </h4>
                                    <div className="bg-blue-50/50 border border-blue-100 p-8 rounded-[40px] flex items-center gap-6">
                                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-blue-600">
                                            <TbTruckDelivery size={32} />
                                        </div>
                                        <p className="text-sm font-bold text-blue-800 leading-relaxed">
                                            การตัดค้างสินค้าจะทำตามลำดับเลขที่สัญญาและท่าเรือที่ระบุ <br/>
                                            <span className="opacity-60">ระบบจะทำการลดยอด Pending Qty ทันทีหลังบันทึก</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h4 className="text-sm font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                                        <TbUser className="text-orange-500" /> พนักงานผู้ทำรายการ
                                    </h4>
                                    <FormInput label="ผู้รับผิดชอบ" defaultValue="SP137 - สมพร ใจดี" icon={TbUser} readOnly />
                                </div>
                            </div>

                            <div className="pt-12 flex justify-end gap-5">
                                <button onClick={() => setView('dashboard')} className="px-10 py-5 text-gray-400 font-bold hover:text-gray-600 transition-all">กลับหน้าหลัก</button>
                                <button onClick={() => handleAction('ตัดของแถมค้าง', () => {})} className="px-16 py-5 bg-orange-600 text-white rounded-[24px] font-black shadow-2xl shadow-orange-600/30 hover:bg-orange-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center gap-3">
                                    <TbCheck size={24} /> ยืนยันบันทึกตัดค้าง
                                </button>
                            </div>
                        </div>
                    )}

                    {view === 'front-sale' && (
                        <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                <FormInput label="รหัสสินค้าที่ขาย" placeholder="ค้นหาหรือสแกนบาร์โค้ด..." icon={TbSearch} value={saleForm.itemCode} onChange={(e:any) => setSaleForm({...saleForm, itemCode: e.target.value})} />
                                <FormInput label="จำนวนที่ขาย" type="number" value={saleForm.qty} onChange={(e:any) => setSaleForm({...saleForm, qty: e.target.value})} />
                                <FormInput label="ราคาขาย (บาท / หน่วย)" type="number" value={saleForm.sellPrice} onChange={(e:any) => setSaleForm({...saleForm, sellPrice: e.target.value})} icon={TbCurrencyDollar} />
                            </div>
                            
                            <div className="bg-gray-900 rounded-[48px] p-12 text-white flex flex-col md:flex-row justify-between items-center shadow-2xl">
                                <div className="flex items-center gap-8">
                                    <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center text-white shadow-lg">
                                        <TbCurrencyDollar size={48} />
                                    </div>
                                    <div>
                                        <h4 className="text-3xl font-black tracking-tight">สรุปยอดรวมหน้าร้าน</h4>
                                        <p className="text-emerald-500 font-bold mt-1 uppercase tracking-widest text-sm">Real-time Sales Calculation</p>
                                    </div>
                                </div>
                                <div className="text-right mt-8 md:mt-0">
                                    <p className="text-[12px] font-black text-gray-500 uppercase tracking-[0.4em] mb-2">Total Amount Due</p>
                                    <p className="text-6xl font-black text-emerald-400 tracking-tighter">{(Number(saleForm.qty) * Number(saleForm.sellPrice)).toLocaleString()} <span className="text-2xl text-white">฿</span></p>
                                </div>
                            </div>

                            <div className="pt-12 flex justify-end gap-6">
                                <button onClick={() => setView('dashboard')} className="px-10 py-5 text-gray-400 font-bold hover:text-gray-600 transition-all">กลับหน้าหลัก</button>
                                <button onClick={() => handleAction('ขายหน้าร้าน', () => {})} className="px-20 py-5 bg-emerald-600 text-white rounded-[24px] font-black shadow-2xl shadow-emerald-600/30 hover:bg-emerald-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center gap-4 text-lg">
                                    <TbCheck size={28} /> ยืนยันบันทึกการขาย
                                </button>
                            </div>
                        </div>
                    )}

                    {view === 'depreciation' && (
                        <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                                <FormInput label="รหัสสินค้า" icon={TbSearch} value={depreciationForm.itemCode} onChange={(e:any) => setDepreciationForm({...depreciationForm, itemCode: e.target.value})} />
                                <FormInput label="จำนวนที่เสื่อมสภาพ" type="number" value={depreciationForm.qty} onChange={(e:any) => setDepreciationForm({...depreciationForm, qty: e.target.value})} />
                                <FormInput label="% ค่าเสื่อมสะสม" type="number" value={depreciationForm.rate} onChange={(e:any) => setDepreciationForm({...depreciationForm, rate: e.target.value})} icon={TbTrendingDown} />
                            </div>
                            <div className="space-y-4">
                                <label className="text-[12px] font-black text-gray-400 uppercase tracking-widest ml-1">รายละเอียดสาเหตุ (Damage Details)</label>
                                <textarea className="w-full h-48 px-8 py-6 bg-gray-50/50 border border-gray-100 rounded-[40px] text-lg font-bold text-gray-700 outline-none focus:bg-white focus:border-rose-500 focus:ring-8 focus:ring-rose-500/5 transition-all resize-none shadow-inner" placeholder="อธิบายสาเหตุการชำรุด หรือสภาพสินค้าปัจจุบัน..."></textarea>
                            </div>
                            <div className="pt-12 flex justify-end gap-6 border-t border-gray-50">
                                <button onClick={() => setView('dashboard')} className="px-10 py-5 text-gray-400 font-bold hover:text-gray-600 transition-all">กลับหน้าหลัก</button>
                                <button onClick={() => handleAction('บันทึกค่าเสื่อม', () => {})} className="px-16 py-5 bg-rose-600 text-white rounded-[24px] font-black shadow-2xl shadow-rose-600/30 hover:bg-rose-700 hover:-translate-y-1 transition-all active:scale-95 flex items-center gap-3">
                                    <TbCheck size={24} /> บันทึกรายการ
                                </button>
                            </div>
                        </div>
                    )}

                    {view === 'import' && (
                        <div className="space-y-12 animate-in fade-in zoom-in-95 duration-500 h-full flex flex-col items-center justify-center py-10">
                            <div className="w-full border-8 border-dashed border-gray-50 rounded-[80px] p-24 text-center hover:border-indigo-500 hover:bg-indigo-50/10 transition-all cursor-pointer group bg-gray-50/20 relative">
                                <div className="w-32 h-32 bg-white rounded-[32px] flex items-center justify-center text-indigo-500 mx-auto mb-10 shadow-2xl group-hover:scale-125 group-hover:rotate-6 transition-all duration-500">
                                    <TbArrowUp size={64} />
                                </div>
                                <h4 className="text-4xl font-black text-gray-800 tracking-tight">Drop Excel File to Start Import</h4>
                                <p className="text-gray-400 font-bold mt-4 text-lg">รองรับรูปแบบ .xlsx, .xls และ .csv เท่านั้น</p>
                                <div className="mt-12 flex items-center justify-center gap-8">
                                    <div className="flex items-center gap-3 text-sm font-black text-gray-400 uppercase tracking-widest border border-gray-200 px-6 py-3 rounded-2xl bg-white">
                                        <TbInfoCircle className="text-indigo-500" /> UTF-8 Format
                                    </div>
                                    <div className="flex items-center gap-3 text-sm font-black text-gray-400 uppercase tracking-widest border border-gray-200 px-6 py-3 rounded-2xl bg-white">
                                        <TbFileText className="text-indigo-500" /> Max 10MB
                                    </div>
                                </div>
                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" id="import-file" />
                            </div>
                            <div className="flex gap-6 w-full max-w-2xl">
                                <button onClick={() => setView('dashboard')} className="flex-1 py-5 border border-gray-200 text-gray-400 font-black rounded-3xl hover:bg-gray-100 transition-all">กลับสู่ Dashboard</button>
                                <button onClick={() => handleAction('นำเข้าข้อมูล', () => {})} className="flex-[2] py-5 bg-indigo-600 text-white rounded-3xl font-black shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95">เริ่มกระบวนการนำเข้า (Process Import)</button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Status Bar - Full Width Bottom */}
                <div className="bg-gray-50 px-16 py-6 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <TbHistory className="text-orange-500" size={24} />
                        <p className="text-xs font-black text-gray-500 uppercase tracking-[0.2em]">Transaction Log: Ready to process new records</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">System Cloud Sync Active</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GiftSpareStockPage;
