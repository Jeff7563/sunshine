/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ปรับปรุงรูปแบบให้สอดคล้องกับ PremiumsReceivePage (Sunshine Design System)
 */
import React, { useState, useMemo } from 'react';
import { 
    TbCheck, TbX, TbQuestionMark, 
    TbSearch, TbPlus, TbTrash, TbBuildingStore, TbUser, 
    TbCalendar, TbFileText, TbLayoutGrid, TbReceipt
} from 'react-icons/tb';
import Swal from 'sweetalert2';

interface SaleItem {
    id: string;
    code: string;
    name: string;
    category: string;
    qty: number;
    price: number;
    cost: number;
    total: number;
}

interface Product {
    code: string;
    name: string;
    category: string;
    compatibility: string;
    stock: number;
    price: number;
    cost: number;
    location: string;
    vendor: string;
    receiveDate: string;
}

interface ProductSalesPageProps {
    onBack?: () => void;
}

const ProductSalesPage: React.FC<ProductSalesPageProps> = ({ onBack }) => {
    const [activeTab, setActiveTab] = useState<'form' | 'items' | 'vendor'>('form');
    const [cart, setCart] = useState<SaleItem[]>([]);
    
    // Main Form State (ข้อมูลเดิมห้ามเปลี่ยน)
    const [headerForm, setHeaderForm] = useState({
        customerName: 'สมชาย สายลม',
        customerId: 'CUST-001',
        saleDate: new Date().toISOString().split('T')[0],
        invoiceNo: 'INV-260400042',
        paymentMethod: 'credit',
        vatType: 'exclude',
        isItemDiscountBaht: true,
        remark: '',
        branch: 'RT',
        salesPerson: 'SP137'
    });

    const [entryForm, setEntryForm] = useState({
        code: '',
        qty: 1,
        price: 0,
        name: '',
        category: 'ชุดส่งกำลัง',
        cost: 0,
        discount: 0,
        stock: 0
    });

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchCriteria, setSearchCriteria] = useState('name');
    const [selectedProductCode, setSelectedProductCode] = useState<string | null>(null);
    const [searchResults, setSearchResults] = useState<Product[]>([]);

    const products: Product[] = [
        { code: 'SP-DID-428', name: 'โซ่ DID 428H (132 ข้อ)', category: 'ชุดส่งกำลัง', compatibility: 'Wave, Dream, MSX', stock: 25, price: 650, cost: 480, location: 'A1-04', vendor: 'บจก. ดีไอดี ไทย', receiveDate: '2024-04-10' },
        { code: 'SP-BRK-W125', name: 'ผ้าเบรกหน้า (แท้ศูนย์)', category: 'ระบบเบรก', compatibility: 'Wave 125, MSX, PCX', stock: 4, price: 220, cost: 145, location: 'B2-11', vendor: 'AP Honda', receiveDate: '2024-04-15' },
        { code: 'GF-HELM-01', name: 'หมวกกันน็อก Index (สีดำ)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 12, price: 850, cost: 450, location: 'G1-01', vendor: 'Index Thailand', receiveDate: '2024-04-20' },
        { code: 'GF-JACK-02', name: 'เสื้อแจ็คเก็ต Sunshine (L)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 50, price: 450, cost: 220, location: 'G2-05', vendor: 'Sunshine Factory', receiveDate: '2024-04-22' },
        { code: 'SP-OIL-1L', name: 'น้ำมันเครื่อง 4T (1 ลิตร)', category: 'ของเหลว', compatibility: 'รถมอเตอร์ไซค์ 4 จังหวะ', stock: 100, price: 160, cost: 110, location: 'S1-01', vendor: 'Castrol Thailand', receiveDate: '2024-04-25' },
    ];

    const handleCodeChange = (code: string) => {
        const found = products.find(p => p.code === code);
        if (found) {
            setEntryForm(prev => ({
                ...prev, code, name: found.name, price: found.price, category: found.category, cost: found.cost, stock: found.stock 
            }));
        } else {
            setEntryForm(prev => ({ ...prev, code, name: '', price: 0, cost: 0, stock: 0 }));
        }
    };

    const addToCart = () => {
        if (!entryForm.code || !entryForm.name || entryForm.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสสินค้าที่ถูกต้องและจำนวน', 'warning');
            return;
        }
        const newItem: SaleItem = {
            id: Date.now().toString(),
            code: entryForm.code,
            name: entryForm.name,
            category: entryForm.category,
            qty: entryForm.qty,
            price: entryForm.price,
            cost: entryForm.cost,
            total: (entryForm.qty * entryForm.price) - entryForm.discount
        };
        setCart([...cart, newItem]);
        setEntryForm({ code: '', qty: 1, price: 0, name: '', category: 'ชุดส่งกำลัง', cost: 0, discount: 0, stock: 0 });
    };

    const subTotal = useMemo(() => cart.reduce((sum, item) => sum + item.total, 0), [cart]);

    const handleSearch = () => {
        const term = searchQuery.toLowerCase();
        const filtered = products.filter(p => {
            if (searchCriteria === 'name') return p.name.toLowerCase().includes(term);
            if (searchCriteria === 'code') return p.code.toLowerCase().includes(term);
            if (searchCriteria === 'category') return p.category.toLowerCase().includes(term);
            if (searchCriteria === 'vendor') return p.vendor.toLowerCase().includes(term);
            return true;
        });
        setSearchResults(filtered);
    };

    // Helper Components
    const FormRow = ({ label, children, icon: Icon }: any) => (
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
            <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">{label}</label>
            <div className="flex-1 relative">
                {children}
                {Icon && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-300 group-focus-within:text-orange-500 transition-colors pointer-events-none">
                        <Icon size={16} />
                    </div>
                )}
            </div>
        </div>
    );

    const InputNew = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.readOnly ? 'bg-slate-50 text-slate-500 cursor-not-allowed border-dashed' : ''}`}
        />
    );

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            {/* Top Header Area Area - ปรับตาม PremiumsReceivePage */}
            <header className="bg-white border-b border-slate-200 px-10 py-6 flex flex-wrap lg:flex-nowrap items-center justify-between gap-6 sticky top-0 z-40 shadow-sm">
                <div className="flex items-center gap-10">
                    {/* Title area */}
                    <div className="flex items-center gap-4 pr-10 border-r border-slate-100">
                        <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
                            <TbReceipt size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกขายสินค้า / บริการ</h1>
                            <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mt-1">
                                Sale Transaction / <span className="text-slate-400">Entry Form</span>
                            </p>
                        </div>
                    </div>

                    {/* Info Cards */}
                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                                <TbUser size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">ผู้บันทึก</p>
                                <p className="text-sm font-black text-slate-700">{headerForm.salesPerson}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                                <TbCalendar size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">วันที่ขาย</p>
                                <p className="text-sm font-black text-slate-700">{headerForm.saleDate}</p>
                            </div>
                        </div>
                        <div className="pl-10 border-l border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">เลขที่ใบสำคัญ</p>
                            <p className="text-xl font-black text-orange-600 leading-none">{headerForm.invoiceNo}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-5 py-3 text-slate-500 text-sm font-black hover:text-orange-600 transition-colors">
                        <TbQuestionMark size={16} /> สอบถาม
                    </button>
                    <button onClick={() => setCart([])} className="flex items-center gap-2 px-6 py-3 bg-orange-50 text-orange-600 text-sm font-black rounded-2xl hover:bg-orange-100 transition-all border border-orange-100/50">
                        <TbPlus size={20} /> เริ่มรายการใหม่
                    </button>
                    <div className="w-px h-10 bg-slate-100 mx-2" />
                    <button onClick={() => onBack?.()} className="px-8 py-3 bg-rose-500 text-white text-sm font-black rounded-2xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-200">
                        ยกเลิกรายการ
                    </button>
                    <button 
                        onClick={() => {
                            if (cart.length === 0) return void Swal.fire('ตะกร้าว่าง', 'กรุณาเพิ่มสินค้าก่อนบันทึก', 'warning');
                            void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                            setCart([]);
                        }}
                        className="flex items-center gap-2 px-10 py-3 bg-orange-600 text-white text-sm font-black rounded-2xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200"
                    >
                        <TbCheck size={18} /> บันทึกข้อมูล
                    </button>
                </div>
            </header>

            {/* Navigation Tabs - ปรับให้สอดคล้องกับมาตรฐานใหม่ */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'form', label: 'ฟอร์มการขาย', icon: TbFileText },
                    { id: 'items', label: 'รายการในตะกร้า', icon: TbLayoutGrid, count: cart.length },
                    { id: 'vendor', label: 'ผู้จัดจำหน่าย', icon: TbBuildingStore }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                        {tab.count !== undefined && <span className="ml-1 bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px]">{tab.count}</span>}
                    </button>
                ))}
            </div>

            {/* Main Content Area */}
            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    
                    {/* Left Section: Form */}
                    <div className="lg:col-span-8 flex flex-col gap-8">
                        {activeTab === 'form' ? (
                            <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden p-12 relative">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                    <TbReceipt size={160} />
                                </div>
                                
                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                    <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                        <TbFileText size={32} />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารการขาย</h2>
                                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Sale Header & Customer Information</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                    <FormRow label="สาขาที่รับสินค้า" icon={TbFileText}>
                                        <InputNew value={headerForm.branch} readOnly />
                                    </FormRow>
                                    <FormRow label="วันที่ขายสินค้า" icon={TbCalendar}>
                                        <InputNew type="date" value={headerForm.saleDate} onChange={e => setHeaderForm({...headerForm, saleDate: e.target.value})} />
                                    </FormRow>
                                    <FormRow label="เลขที่ P/O" icon={TbFileText}>
                                        <InputNew placeholder="ระบุเลขที่ P/O..." />
                                    </FormRow>
                                    <FormRow label="รหัสลูกค้า" icon={TbFileText}>
                                        <InputNew value={headerForm.customerId} onChange={e => setHeaderForm({...headerForm, customerId: e.target.value})} />
                                    </FormRow>
                                    <FormRow label="พนักงานขาย" icon={TbFileText}>
                                        <InputNew value={headerForm.salesPerson} readOnly />
                                    </FormRow>
                                    <FormRow label="ชื่อลูกค้า" icon={TbUser}>
                                        <InputNew value={headerForm.customerName} onChange={e => setHeaderForm({...headerForm, customerName: e.target.value})} />
                                    </FormRow>
                                    <FormRow label="รหัสสินค้า" icon={TbSearch}>
                                        <div className="flex gap-2 relative">
                                            <input 
                                                value={entryForm.code}
                                                onChange={e => handleCodeChange(e.target.value)}
                                                placeholder="รหัส หรือ สแกน..."
                                                className="w-full px-4 py-2.5 bg-orange-50/30 border border-orange-200 rounded-xl text-sm font-black text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all placeholder:text-orange-300"
                                            />
                                            <button onClick={() => setIsSearchOpen(true)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-orange-400 hover:text-orange-600 transition-colors">
                                                <TbSearch size={20} />
                                            </button>
                                        </div>
                                    </FormRow>
                                    <FormRow label="เอกสารอ้างอิง" icon={TbFileText}>
                                        <InputNew placeholder="ใบเสนอราคา/ใบจอง..." />
                                    </FormRow>
                                    <FormRow label="ชื่อสินค้า" icon={TbFileText}>
                                        <InputNew value={entryForm.name} readOnly placeholder="ระบุรหัสเพื่อตรวจสอบ..." />
                                    </FormRow>
                                    <FormRow label="วันที่ส่งมอบ" icon={TbCalendar}>
                                        <InputNew type="date" />
                                    </FormRow>
                                    <FormRow label="จำนวน" icon={TbPlus}>
                                        <InputNew type="number" value={entryForm.qty} onChange={e => setEntryForm({...entryForm, qty: parseInt(e.target.value) || 0})} />
                                    </FormRow>
                                    <FormRow label="วันที่ใบกำกับ" icon={TbCalendar}>
                                        <InputNew type="date" />
                                    </FormRow>
                                    <FormRow label="ราคาต่อหน่วย" icon={TbFileText}>
                                        <InputNew type="number" value={entryForm.price} onChange={e => setEntryForm({...entryForm, price: parseFloat(e.target.value) || 0})} />
                                    </FormRow>
                                    <FormRow label="วันครบดีล" icon={TbCalendar}>
                                        <InputNew type="date" />
                                    </FormRow>
                                    <FormRow label="% ส่วนลด" icon={TbFileText}>
                                        <InputNew type="number" value={entryForm.discount} onChange={e => setEntryForm({...entryForm, discount: parseFloat(e.target.value) || 0})} />
                                    </FormRow>
                                    <FormRow label="อัตราภาษี" icon={TbFileText}>
                                        <InputNew value="7" readOnly />
                                    </FormRow>
                                </div>

                                <div className="mt-14 pt-10 border-t border-slate-50 flex justify-end relative z-10">
                                    <button onClick={addToCart} className="px-12 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3 active:scale-95">
                                        <TbPlus size={22} /> เพิ่มรายการลงในตะกร้า
                                    </button>
                                </div>
                            </div>
                        ) : activeTab === 'items' ? (
                            <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                                <div className="px-10 py-8 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <TbLayoutGrid className="text-orange-600" size={24} />
                                        <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">รายการสินค้าในตะกร้า</h3>
                                    </div>
                                    <span className="bg-orange-600 text-white px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">{cart.length} รายการ</span>
                                </div>
                                <div className="flex-1 overflow-auto">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50/30 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                                            <tr>
                                                <th className="px-10 py-5">ลำดับ</th>
                                                <th className="px-6 py-5">รหัสสินค้า</th>
                                                <th className="px-6 py-5">รายการสินค้า</th>
                                                <th className="px-6 py-5 text-right">จำนวน</th>
                                                <th className="px-6 py-5 text-right">หน่วยละ</th>
                                                <th className="px-6 py-5 text-right">ส่วนลด</th>
                                                <th className="px-6 py-5 text-right">จำนวนเงิน</th>
                                                <th className="px-6 py-5 text-center">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-50 text-sm font-bold">
                                            {cart.map((item, idx) => (
                                                <tr key={item.id} className="hover:bg-orange-50/20 transition-all group">
                                                    <td className="px-10 py-5 text-center font-black text-slate-300">{idx + 1}</td>
                                                    <td className="px-6 py-5 font-black text-slate-700">{item.code}</td>
                                                    <td className="px-6 py-5 font-black text-slate-600">{item.name}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-800">{item.qty}</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-600">{item.price.toLocaleString()}</td>
                                                    <td className="px-6 py-5 text-right text-rose-500 font-black">0.00</td>
                                                    <td className="px-6 py-5 text-right font-black text-slate-900">{item.total.toLocaleString()}</td>
                                                    <td className="px-6 py-5 text-center">
                                                        <button onClick={() => setCart(cart.filter(c => c.id !== item.id))} className="p-2 text-slate-300 hover:text-rose-500 transition-all">
                                                            <TbTrash size={20} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {cart.length === 0 && (
                                                <tr>
                                                    <td colSpan={8} className="py-24 text-center">
                                                        <div className="flex flex-col items-center gap-4 text-slate-200">
                                                            <TbLayoutGrid size={80} className="opacity-10" />
                                                            <p className="text-sm font-black uppercase tracking-[0.2em] italic">ยังไม่มีรายการสินค้า</p>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-24 text-center">
                                <TbBuildingStore size={100} className="mx-auto text-slate-100 mb-6" />
                                <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">ข้อมูลผู้จัดจำหน่าย</h3>
                                <p className="text-sm text-slate-400 font-bold max-w-xs mx-auto italic underline decoration-slate-200 underline-offset-4 tracking-wide">กรุณาเลือกรหัสสินค้าเพื่อตรวจสอบข้อมูลผู้จำหน่ายหลัก</p>
                            </div>
                        )}
                    </div>

                    {/* Right Section: Summary & Settings */}
                    <div className="lg:col-span-4 flex flex-col gap-10">
                        <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                            <div className="p-10 space-y-10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 text-orange-500/5 pointer-events-none">
                                    <TbReceipt size={100} />
                                </div>

                                <div className="space-y-2 pb-6 border-b border-slate-50 relative z-10">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">เลขที่ใบเสร็จรับเงิน</p>
                                    <p className="text-3xl font-black text-orange-600 tracking-tight leading-none">{headerForm.invoiceNo}</p>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <TbUser size={14} /> ประเภทการชำระ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100">
                                        <button 
                                            onClick={() => setHeaderForm({...headerForm, paymentMethod: 'cash'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${headerForm.paymentMethod === 'cash' ? 'bg-white text-orange-600 shadow-md ring-1 ring-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            เงินสด
                                        </button>
                                        <button 
                                            onClick={() => setHeaderForm({...headerForm, paymentMethod: 'credit'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${headerForm.paymentMethod === 'credit' ? 'bg-white text-orange-600 shadow-md ring-1 ring-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            เครดิต
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <TbCalendar size={14} /> ป้อนจำนวนเงินแบบ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100">
                                        <button 
                                            onClick={() => setHeaderForm({...headerForm, vatType: 'include'})}
                                            className={`py-3 rounded-xl text-[11px] font-black transition-all ${headerForm.vatType === 'include' ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button 
                                            onClick={() => setHeaderForm({...headerForm, vatType: 'exclude'})}
                                            className={`py-3 rounded-xl text-[11px] font-black transition-all ${headerForm.vatType === 'exclude' ? 'bg-white text-blue-600 shadow-md ring-1 ring-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>

                                <label className="flex items-center gap-4 cursor-pointer p-5 bg-orange-50/30 rounded-[20px] border border-orange-100/50 group hover:bg-orange-50 transition-all relative z-10">
                                    <input 
                                        type="checkbox" 
                                        checked={headerForm.isItemDiscountBaht} 
                                        onChange={e => setHeaderForm({...headerForm, isItemDiscountBaht: e.target.checked})}
                                        className="w-5 h-5 rounded-md text-orange-600 border-slate-300 focus:ring-orange-500" 
                                    />
                                    <span className="text-sm font-black text-slate-700">ส่วนลด Items เป็นบาท</span>
                                </label>

                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <TbReceipt size={14} /> หมายเหตุเพิ่มเติม
                                    </label>
                                    <textarea 
                                        value={headerForm.remark}
                                        onChange={e => setHeaderForm({...headerForm, remark: e.target.value})}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-3xl text-sm font-bold text-slate-600 h-36 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-200 transition-all resize-none shadow-inner"
                                        placeholder="ระบุข้อความเพิ่มเติม..."
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-900 p-10 flex flex-col gap-1 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-orange-500/20 transition-all duration-700" />
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-3 relative z-10">Grand Total Amount</span>
                                <div className="flex items-baseline justify-between relative z-10">
                                    <span className="text-5xl font-black text-white leading-none tracking-tight">{subTotal.toLocaleString()}</span>
                                    <span className="text-2xl font-black text-orange-500 uppercase">THB</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Product Search Modal */}
            {isSearchOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsSearchOpen(false)} />
                    <div className="relative w-full max-w-6xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">สอบถามข้อมูลสินค้า</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Inventory Management System</p>
                            </div>
                            <button onClick={() => setIsSearchOpen(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-10 bg-white space-y-8">
                            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">ค้นหาจาก</span>
                                    <select 
                                        value={searchCriteria}
                                        onChange={(e) => setSearchCriteria(e.target.value)}
                                        className="h-12 px-5 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[180px]"
                                    >
                                        <option value="name">ชื่อสินค้า</option>
                                        <option value="code">รหัสสินค้า</option>
                                        <option value="category">ประเภท</option>
                                        <option value="vendor">ผู้จำหน่าย</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        type="text"
                                        placeholder="พิมพ์คำค้นหา..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                    />
                                </div>
                                <button onClick={handleSearch} className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหาข้อมูล
                                </button>
                            </div>

                            <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm max-h-[400px] overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-5">รหัสสินค้า</th>
                                            <th className="px-6 py-5">ชื่อสินค้า</th>
                                            <th className="px-6 py-5">ประเภท</th>
                                            <th className="px-6 py-5 text-right">สต๊อก</th>
                                            <th className="px-6 py-5 text-right">ราคา</th>
                                            <th className="px-6 py-5 text-right">ตำแหน่ง</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {searchResults.map(product => (
                                            <tr 
                                                key={product.code}
                                                onClick={() => setSelectedProductCode(product.code)}
                                                onDoubleClick={() => {
                                                    handleCodeChange(product.code);
                                                    setIsSearchOpen(false);
                                                }}
                                                className={`border-b border-slate-50 hover:bg-orange-50/50 cursor-pointer transition-all group ${selectedProductCode === product.code ? 'bg-orange-50' : ''}`}
                                            >
                                                <td className="px-6 py-5 text-orange-600 font-black">{product.code}</td>
                                                <td className="px-6 py-5 text-slate-800 font-black">{product.name}</td>
                                                <td className="px-6 py-5">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${product.category === 'ของแถม' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                                                        {product.category}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">{product.stock}</td>
                                                <td className="px-6 py-5 text-right text-slate-500">{product.price.toLocaleString()}</td>
                                                <td className="px-6 py-5 text-right text-slate-400 font-bold tracking-tight">{product.location}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    พบทั้งหมด {searchResults.length} รายการ — <span className="text-orange-500 italic underline uppercase tracking-widest">Double Click เพื่อเลือก</span>
                                </span>
                                <div className="flex gap-4">
                                    <button onClick={() => setIsSearchOpen(false)} className="px-8 py-3 text-sm font-black text-slate-400 hover:text-slate-800 transition-all uppercase tracking-widest">ยกเลิก</button>
                                    <button 
                                        onClick={() => {
                                            if (selectedProductCode) {
                                                handleCodeChange(selectedProductCode);
                                                setIsSearchOpen(false);
                                            }
                                        }}
                                        disabled={!selectedProductCode}
                                        className={`px-12 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${selectedProductCode ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'bg-slate-100 text-slate-300 cursor-not-allowed'}`}
                                    >
                                        ตกลงเลือกรายการ
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductSalesPage;