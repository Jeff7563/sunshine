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
    const [searchParams] = useSearchParams();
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
                        <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">บันทึกด่วน</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {[
                            { label: 'รับสินค้าเข้า', icon: TbTruckDelivery, desc: 'บันทึกรับของแถมใหม่', color: 'bg-white border-gray-200 text-orange-600', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/receive') },
                            { label: 'ตัดของแถมค้าง', icon: TbPlus, desc: 'จ่ายของตามสัญญา/Port', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => navigate('/premiums/backlog') },
                            { label: 'ขายของหน้าร้าน', icon: TbCurrencyDollar, desc: 'ขายปลีกตัดสต๊อกทันที', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('front-sale') },
                            { label: 'บันทึกค่าเสื่อม', icon: TbTrendingDown, desc: 'ปรับลดมูลค่าสินค้าชำรุด', color: 'bg-white border-gray-200 text-gray-700', hover: 'hover:border-orange-600 hover:bg-orange-50/50', action: () => setView('depreciation') },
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
                                    <h4 className="font-bold text-base tracking-tight">{act.label}</h4>
                                </div>
                                <p className="text-[11px] opacity-60 font-bold uppercase tracking-wider">{act.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Table Card - True Full Width */}
                <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-6 py-5 border-b border-gray-100 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <h3 className="text-lg font-extrabold text-gray-800 tracking-tight">รายการสต๊อกปัจจุบัน</h3>
                            <div className="h-4 w-px bg-gray-200 hidden xl:block" />
                            <label className="flex items-center gap-2 cursor-pointer group bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 hover:bg-white transition-all shadow-inner">
                                <input type="checkbox" checked={showDiscontinued} onChange={(e) => setShowDiscontinued(e.target.checked)} className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500/20" />
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-tighter">แสดงสินค้าเลิกผลิต</span>
                            </label>
                        </div>
                        
                        <div className="flex flex-col md:flex-row items-center gap-4">
                            <div className="relative group w-full md:w-96">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหารหัสสินค้า, ชื่อรายการ..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-50 outline-none text-sm font-bold shadow-sm transition-all"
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
                            <thead className="bg-gray-50 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100">รหัส</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100">รายการสินค้า</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100">ประเภท</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100 text-right">คงเหลือ</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100 text-right">ค้าง</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100 text-right">จอง</th>
                                    <th className="px-6 py-4 font-bold border-r border-gray-100 text-right">ราคา</th>
                                    <th className="px-6 py-4 text-center font-bold">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm font-medium">
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-orange-50/30 transition-all group cursor-pointer">
                                        <td className="px-6 py-4 font-black text-orange-600 tracking-tighter group-hover:underline">{item.code}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-800 text-base tracking-tight">{item.name}</span>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">Port: {item.port}</span>
                                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">สัญญา: {item.contractNo}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase border shadow-sm ${item.category === 'ของแถม' ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                {item.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-black text-gray-900 text-lg">{item.stock}</td>
                                        <td className="px-6 py-4 text-right font-black text-red-500">{item.pendingQty}</td>
                                        <td className="px-6 py-4 text-right font-black text-gray-400">{item.reservedQty}</td>
                                        <td className="px-6 py-4 text-right font-black text-gray-800">{item.unitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex flex-col items-center gap-1.5">
                                                {item.isDiscontinued && <span className="px-3 py-1 bg-red-50 text-red-600 border border-red-100 rounded-full text-[9px] font-black uppercase tracking-tighter shadow-sm">เลิกผลิต</span>}
                                                {item.recommendation === 'should_order' && <span className="px-3 py-1 bg-green-50 text-green-600 border border-green-100 rounded-full text-[9px] font-black uppercase tracking-tighter shadow-sm">ควรเติมสต๊อก</span>}
                                                {!item.isDiscontinued && item.recommendation === 'normal' && <span className="px-3 py-1 bg-gray-50 text-gray-400 border border-gray-100 rounded-full text-[9px] font-black uppercase tracking-tighter">ปกติ</span>}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Table Footer Summary */}
                    <div className="bg-gray-800 px-6 py-4 flex items-center justify-between text-white text-sm">
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-gray-400 uppercase">รายการทั้งหมด</span>
                                <span className="font-bold">{filteredItems.length} SKU</span>
                            </div>
                            <div className="w-px h-6 bg-gray-700" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-gray-400 uppercase">จำนวนสต๊อกรวม</span>
                                <span className="font-bold">{filteredItems.reduce((s, i) => s + i.stock, 0)} ชิ้น</span>
                            </div>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-bold text-gray-400 uppercase">มูลค่าสต๊อกรวม</span>
                            <span className="text-xl font-bold text-orange-400">{filteredItems.reduce((s, i) => s + (i.stock * i.unitPrice), 0).toLocaleString()} ฿</span>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    // --- SUB-VIEWS (Forms) ---
    return (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between bg-white p-4 border border-gray-300 rounded shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={() => setView('dashboard')} className="p-2 hover:bg-gray-100 rounded text-gray-500 transition-all"><TbArrowLeft size={24} /></button>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">
                            {view === 'cut-pending' && 'ตัดจ่ายของแถมค้าง'}
                            {view === 'front-sale' && 'บันทึกขายของหน้าร้าน'}
                            {view === 'depreciation' && 'บันทึกค่าเสื่อมสภาพสินค้า'}
                        </h2>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">Premium Inventory Transaction</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setView('dashboard')} className="px-6 py-2 bg-white border border-gray-300 text-gray-500 rounded font-bold hover:bg-gray-50 text-sm">ยกเลิก</button>
                    <button 
                        onClick={() => handleAction('บันทึกรายการ', () => {
                            // Example of using setItems to update stock
                            const currentForm = view === 'cut-pending' ? cutForm : view === 'front-sale' ? saleForm : depreciationForm;
                            setItems(prev => prev.map(item => {
                                if (item.code === currentForm.itemCode) {
                                    return { ...item, stock: Math.max(0, item.stock - currentForm.qty) };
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

                {view === 'front-sale' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <FormInput label="รหัสสินค้า" value={saleForm.itemCode} onChange={(e:any) => setSaleForm({...saleForm, itemCode: e.target.value})} icon={TbBox} />
                        <FormInput label="จำนวนขาย" value={saleForm.qty} type="number" onChange={(e:any) => setSaleForm({...saleForm, qty: parseInt(e.target.value)})} icon={TbPlus} />
                        <FormInput label="ราคาขาย (บาท)" value={saleForm.sellPrice} type="number" onChange={(e:any) => setSaleForm({...saleForm, sellPrice: parseFloat(e.target.value)})} icon={TbCurrencyDollar} />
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
