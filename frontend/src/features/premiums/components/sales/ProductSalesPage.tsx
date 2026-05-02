/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ทำหน้าที่:
 * 1. จัดการการขายสินค้าพรีเมียมและอะไหล่แบบ Point of Sale (POS)
 * 2. รองรับการเลือกสินค้าผ่านการค้นหาหรือสแกนรหัส, ระบบตะกร้าสินค้า (Cart), และการคำนวณภาษี (VAT)
 * 3. จัดการข้อมูลลูกค้า, พนักงานขาย, และประวัติการจัดจำหน่าย (Supplier Information)
 */
import React, { useState, useMemo } from 'react';
import { 
    TbCheck, TbX,
    TbPrinter, TbHistory, TbQuestionMark, TbDoorExit, TbSearch, TbPlus, TbTrash, TbBuildingStore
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
    
    // Main Form State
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
    const [hasSearched, setHasSearched] = useState(false);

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
                ...prev,
                code,
                name: found.name,
                price: found.price,
                category: found.category,
                cost: found.cost,
                stock: found.stock 
            }));
        } else {
            setEntryForm(prev => ({
                ...prev,
                code,
                name: '',
                price: 0,
                cost: 0,
                stock: 0
            }));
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
            name: entryForm.name || 'สินค้าทั่วไป',
            category: entryForm.category,
            qty: entryForm.qty,
            price: entryForm.price,
            cost: entryForm.cost,
            total: (entryForm.qty * entryForm.price) - entryForm.discount
        };
        setCart([...cart, newItem]);
        setEntryForm({ code: '', qty: 1, price: 0, name: '', category: 'ชุดส่งกำลัง', cost: 0, discount: 0, stock: 0 });
    };

    const subTotal = useMemo(() => cart.reduce((sum: number, item: SaleItem) => sum + item.total, 0), [cart]);

    const Label = ({ children }: { children: React.ReactNode }) => (
        <label className="text-sm font-bold text-gray-700 whitespace-nowrap min-w-[120px] text-right">{children}</label>
    );

    const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none font-medium text-gray-800"
        />
    );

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
        setHasSearched(true);
    };

    return (
        <div className="bg-[#eef2f5] flex flex-col font-sans rounded-2xl overflow-hidden shadow-sm border border-gray-100 min-h-[calc(100vh-180px)]">
            {/* Window Header */}
            <div className="bg-[#f1f3f4] border-b border-gray-300 px-4 py-2 flex justify-between items-center">
                <h1 className="text-sm font-bold text-gray-700 tracking-wide uppercase">บันทึกขายสินค้า / บริการหน้าร้าน</h1>
                <button onClick={() => onBack?.()} className="p-1 text-gray-400 hover:text-white hover:bg-red-500 rounded transition-all shadow-sm group" title="ปิดหน้าต่าง">
                    <TbX size={18} className="group-hover:scale-110 transition-transform" />
                </button>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white border-b border-gray-200 flex px-1 pt-1">
                <button 
                    onClick={() => setActiveTab('form')}
                    className={`px-6 py-2 text-sm font-semibold transition-all border-t-4 tracking-wide ${activeTab === 'form' ? 'bg-white border-orange-500 text-orange-600' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                >
                    ข้อมูลการขาย
                </button>
                <button 
                    onClick={() => setActiveTab('items')}
                    className={`px-6 py-2 text-sm font-bold transition-all border-t-4 ${activeTab === 'items' ? 'bg-white border-orange-500 text-orange-600' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                >
                    รายการสินค้า ({cart.length})
                </button>
                <button 
                    onClick={() => setActiveTab('vendor')}
                    className={`px-6 py-2 text-sm font-bold transition-all border-t-4 ${activeTab === 'vendor' ? 'bg-white border-orange-500 text-orange-600' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                >
                    ผู้จัดจำหน่าย
                </button>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col">
                {activeTab === 'form' && (
                    <div className="flex-1 overflow-auto p-4 flex flex-col gap-4">
                        <div className="bg-white border border-gray-300 rounded shadow-sm p-6 flex flex-col lg:flex-row gap-8">
                            {/* Left Column: Form Fields */}
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-4">
                                    <Label>สาขาที่ขาย</Label>
                                    <Input value={headerForm.branch} readOnly />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>ชื่อลูกค้า</Label>
                                    <Input value={headerForm.customerName} onChange={e => setHeaderForm({...headerForm, customerName: e.target.value})} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>พนักงานขาย</Label>
                                    <Input value={headerForm.salesPerson} readOnly />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>รหัสสินค้า</Label>
                                    <div className="flex-1 flex gap-2">
                                        <div className="flex-1 relative">
                                            <input 
                                                value={entryForm.code}
                                                onChange={e => handleCodeChange(e.target.value)}
                                                placeholder="รหัส หรือ สแกน..."
                                                className="w-full px-3 py-1.5 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none font-bold text-orange-600 bg-orange-50/30"
                                            />
                                            <button 
                                                onClick={() => setIsSearchOpen(true)}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500 transition-colors"
                                            >
                                                <TbSearch size={16} />
                                            </button>
                                        </div>
                                        <button onClick={addToCart} className="bg-orange-500 text-white px-4 py-1.5 rounded text-sm font-bold hover:bg-orange-600 transition-colors flex items-center gap-2">
                                            <TbPlus size={16} /> เพิ่ม
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>ชื่อสินค้า</Label>
                                    <div className="flex-1 px-3 py-1.5 bg-gray-100 border border-gray-200 rounded text-sm font-bold text-gray-700 min-h-[32px]">
                                        {entryForm.name || <span className="text-gray-400 font-normal italic">กรุณาระบุรหัสเพื่อตรวจสอบ...</span>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>จำนวน</Label>
                                    <Input type="number" value={entryForm.qty} onChange={e => setEntryForm({...entryForm, qty: parseInt(e.target.value) || 0})} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>สต๊อกที่เหลือ</Label>
                                    <div className={`flex-1 px-3 py-1.5 rounded text-sm font-black border ${entryForm.stock > 0 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                        {entryForm.code ? `${entryForm.stock} รายการ` : '-'}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>ราคาต่อหน่วย</Label>
                                    <Input type="number" value={entryForm.price} onChange={e => setEntryForm({...entryForm, price: parseFloat(e.target.value) || 0})} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>% ส่วนลด</Label>
                                    <Input type="number" value={entryForm.discount} onChange={e => setEntryForm({...entryForm, discount: parseFloat(e.target.value) || 0})} />
                                </div>
                            </div>

                            {/* Middle Column: Dates & Codes */}
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-4">
                                    <Label>วันที่ขาย</Label>
                                    <Input type="date" value={headerForm.saleDate} onChange={e => setHeaderForm({...headerForm, saleDate: e.target.value})} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>รหัสลูกค้า</Label>
                                    <div className="flex-1 flex gap-2">
                                        <Input value={headerForm.customerId} />
                                        <button className="p-1.5 border border-gray-300 rounded text-gray-400 hover:text-orange-500 hover:border-orange-500 transition-all">
                                            <TbSearch size={18} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>เอกสารอ้างอิง</Label>
                                    <Input placeholder="เลขที่ใบจอง หรือ ใบเสนอราคา" />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>วันที่ส่งมอบ</Label>
                                    <Input type="date" />
                                </div>
                                <div className="flex items-center gap-4">
                                    <Label>อัตราภาษี</Label>
                                    <Input value="7" readOnly />
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="w-full lg:w-80 space-y-4">
                                <div className="bg-red-50 border border-red-200 p-4 rounded text-center">
                                    <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1">เลขที่ใบเสร็จ</p>
                                    <p className="text-xl font-bold text-red-600 tracking-normal">{headerForm.invoiceNo}</p>
                                </div>

                                <div className="bg-gray-50 border border-gray-200 p-4 rounded space-y-4">
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 mb-2 text-center uppercase tracking-wider">ประเภทการชำระ</p>
                                        <div className="flex justify-center gap-6">
                                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
                                                <input type="radio" name="payType" checked={headerForm.paymentMethod === 'cash'} onChange={() => setHeaderForm({...headerForm, paymentMethod: 'cash'})} className="accent-orange-500 w-4 h-4" />
                                                เงินสด
                                            </label>
                                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 cursor-pointer">
                                                <input type="radio" name="payType" checked={headerForm.paymentMethod === 'credit'} onChange={() => setHeaderForm({...headerForm, paymentMethod: 'credit'})} className="accent-orange-500 w-4 h-4" />
                                                เครดิต
                                            </label>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-200 pt-4">
                                        <p className="text-xs font-bold text-gray-500 mb-2 text-center uppercase tracking-wider">ป้อนจำนวนเงินแบบ</p>
                                        <div className="flex justify-center gap-6">
                                            <label className="flex items-center gap-2 text-[11px] font-bold text-gray-600 cursor-pointer">
                                                <input type="radio" name="vatType" checked={headerForm.vatType === 'include'} onChange={() => setHeaderForm({...headerForm, vatType: 'include'})} className="accent-orange-500 w-3.5 h-3.5" />
                                                รวม VAT
                                            </label>
                                            <label className="flex items-center gap-2 text-[11px] font-bold text-gray-600 cursor-pointer">
                                                <input type="radio" name="vatType" checked={headerForm.vatType === 'exclude'} onChange={() => setHeaderForm({...headerForm, vatType: 'exclude'})} className="accent-orange-500 w-3.5 h-3.5" />
                                                แยก VAT
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-gray-500">หมายเหตุ</p>
                                    <textarea 
                                        className="w-full p-3 border border-gray-300 rounded text-sm h-24 focus:border-orange-500 outline-none"
                                        placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                        value={headerForm.remark}
                                        onChange={e => setHeaderForm({...headerForm, remark: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'items' && (
                    <div className="flex-1 p-4 overflow-hidden flex flex-col">
                        <div className="bg-white border border-gray-300 rounded shadow-sm flex-1 flex flex-col overflow-hidden">
                            <div className="bg-gray-100 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                                <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">รายการสินค้าที่ขาย ({cart.length})</span>
                                <div className="flex gap-4 text-xs font-bold">
                                    <span className="text-gray-500">จำนวนรวม: <span className="text-gray-800">{cart.reduce((s: number, i: SaleItem) => s + i.qty, 0)}</span></span>
                                    <span className="text-gray-500">มูลค่ารวม: <span className="text-orange-600 font-black">{subTotal.toLocaleString()}.-</span></span>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead className="bg-gray-50 text-gray-500 font-bold uppercase border-b border-gray-200 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2 border-r border-gray-200">ลำดับ</th>
                                            <th className="px-4 py-2 border-r border-gray-200">รหัสสินค้า</th>
                                            <th className="px-4 py-2 border-r border-gray-200">รายการสินค้า</th>
                                            <th className="px-4 py-2 border-r border-gray-200 text-right">จำนวน</th>
                                            <th className="px-4 py-2 border-r border-gray-200 text-right">หน่วยละ</th>
                                            <th className="px-4 py-2 border-r border-gray-200 text-right">ส่วนลด</th>
                                            <th className="px-4 py-2 text-right">จำนวนเงิน</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {cart.map((item: SaleItem, idx: number) => (
                                            <tr key={item.id} className="hover:bg-orange-50/50 transition-colors">
                                                <td className="px-4 py-2 border-r border-gray-200 text-center">{idx + 1}</td>
                                                <td className="px-6 py-2 border-r border-gray-200 font-semibold text-gray-700 tracking-wide">{item.code}</td>
                                                <td className="px-4 py-2 border-r border-gray-200 font-medium tracking-wide">{item.name}</td>
                                                <td className="px-4 py-2 border-r border-gray-200 text-right font-bold tracking-wide">{item.qty}</td>
                                                <td className="px-4 py-2 border-r border-gray-200 text-right font-medium tracking-wide">{item.price.toLocaleString()}</td>
                                                <td className="px-4 py-2 border-r border-gray-200 text-right text-red-500 tracking-wide">0.00</td>
                                                <td className="px-4 py-2 text-right font-bold text-gray-800 tracking-wide">{item.total.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                        {cart.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-4 py-10 text-center text-gray-400 italic">ยังไม่มีรายการสินค้าในตะกร้า</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'vendor' && (
                    <div className="flex-1 p-8 bg-white overflow-auto flex justify-center">
                        <div className="w-full max-w-3xl">
                            {entryForm.code && entryForm.name ? (
                                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="flex items-center gap-6 pb-6 border-b border-gray-100">
                                        <div className="w-20 h-20 bg-orange-50 flex items-center justify-center rounded-2xl border border-orange-100 shadow-inner">
                                            <TbBuildingStore className="w-10 h-10 text-orange-500" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.2em] mb-1">ข้อมูลผู้จัดจำหน่ายหลัก</p>
                                            <h2 className="text-2xl font-black text-gray-800 tracking-tight">{products.find(p => p.code === entryForm.code)?.vendor}</h2>
                                            <div className="flex gap-4 mt-2">
                                                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> สถานะ: ปกติ
                                                </span>
                                                <span className="flex items-center gap-1.5 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" /> เครดิต: 30 วัน
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                                        <div className="space-y-6">
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <span className="w-1 h-3 bg-orange-500 rounded-full" /> รายละเอียดติดต่อ
                                                </p>
                                                <div className="space-y-3 pl-3">
                                                    <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                                        <span className="text-xs font-bold text-gray-500">เบอร์โทรศัพท์</span>
                                                        <span className="text-xs font-black text-gray-700">02-123-4567</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                                        <span className="text-xs font-bold text-gray-500">อีเมล</span>
                                                        <span className="text-xs font-black text-gray-700">contact@vendor.co.th</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                                        <span className="text-xs font-bold text-gray-500">LINE ID</span>
                                                        <span className="text-xs font-black text-gray-700">@vendor_official</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <span className="w-1 h-3 bg-orange-500 rounded-full" /> ข้อมูลภาษี
                                                </p>
                                                <div className="space-y-3 pl-3">
                                                    <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                                        <span className="text-xs font-bold text-gray-500">เลขประจำตัวผู้เสียภาษี</span>
                                                        <span className="text-xs font-black text-gray-700">1-2345-67890-12-3</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1 border-b border-gray-50">
                                                        <span className="text-xs font-bold text-gray-500">ประเภทธุรกิจ</span>
                                                        <span className="text-xs font-black text-gray-700">สำนักงานใหญ่</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <span className="w-1 h-3 bg-orange-500 rounded-full" /> ที่อยู่จัดส่ง/วางบิล
                                                </p>
                                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                                    <p className="text-xs font-bold text-gray-600 leading-relaxed">
                                                        123/45 หมู่ที่ 6 ถนนสุขุมวิท ตำบลบางเสาธง <br/>
                                                        อำเภอบางเสาธง จังหวัดสมุทรปราการ 10540
                                                    </p>
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                                    <span className="w-1 h-3 bg-orange-500 rounded-full" /> ประวัติการสั่งซื้อ (ล่าสุด)
                                                </p>
                                                <div className="space-y-2">
                                                    <div className="flex justify-between items-center p-2 bg-orange-50/30 rounded border border-orange-100/30">
                                                        <span className="text-[10px] font-bold text-gray-600">PO-2604-0012</span>
                                                        <span className="text-[10px] font-black text-orange-600">฿45,200.00</span>
                                                    </div>
                                                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded border border-gray-100">
                                                        <span className="text-[10px] font-bold text-gray-600">PO-2604-0008</span>
                                                        <span className="text-[10px] font-black text-gray-700">฿12,800.00</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-3">
                                        <div className="w-8 h-8 bg-blue-100 flex items-center justify-center rounded-lg text-blue-600">
                                            <TbBuildingStore size={20} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-blue-700">หมายเหตุถึงพนักงาน</p>
                                            <p className="text-[10px] font-bold text-blue-600/80 mt-1">ผู้จัดจำหน่ายรายนี้มีรอบวางบิลทุกวันที่ 25 ของเดือน กรุณาตรวจสอบเอกสารให้ครบถ้วนก่อนส่งบัญชี</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                    <TbBuildingStore size={64} className="mb-4 opacity-10" />
                                    <p className="text-sm font-bold">กรุณาเลือกรหัสสินค้าเพื่อดูข้อมูลผู้จัดจำหน่าย</p>
                                    <p className="text-xs mt-1">ระบบจะแสดงข้อมูล Supplier หลักของสินค้าตัวที่ท่านเลือก</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Action Bar */}
            <div className="bg-[#2c3e50] p-2 flex justify-between items-center shadow-lg border-t border-gray-700">
                <div className="flex gap-1">
                    <button className="p-2 bg-gray-600 text-white rounded hover:bg-gray-500 transition-all shadow-sm" title="Print"><TbPrinter size={20} /></button>
                    <button className="p-2 bg-gray-600 text-white rounded hover:bg-gray-500 transition-all shadow-sm" title="History"><TbHistory size={20} /></button>
                </div>
                
                <div className="flex gap-2">
                    <button onClick={addToCart} className="flex items-center gap-2 px-6 py-1.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                        <TbPlus size={18} /> เพิ่ม
                    </button>
                    <button className="flex items-center gap-2 px-6 py-1.5 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 transition-all shadow-sm">
                        <TbTrash size={18} /> ลบ
                    </button>
                    <button onClick={() => setIsSearchOpen(true)} className="flex items-center gap-2 px-6 py-1.5 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 transition-all shadow-sm">
                        <TbQuestionMark size={18} /> สอบถาม
                    </button>
                    <button 
                        onClick={() => {
                            if (cart.length === 0) return void Swal.fire('ตะกร้าว่าง', 'กรุณาเพิ่มสินค้าก่อนบันทึก', 'warning');
                            void Swal.fire('สำเร็จ', 'บันทึกข้อมูลการขายเรียบร้อยแล้ว', 'success');
                            setCart([]);
                        }}
                        className="flex items-center gap-2 px-8 py-1.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 transition-all shadow-sm"
                    >
                        <TbCheck size={18} /> บันทึก
                    </button>
                    <button onClick={() => setCart([])} className="flex items-center gap-2 px-6 py-1.5 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 transition-all shadow-sm">
                        ยกเลิก
                    </button>
                    <button onClick={() => onBack?.()} className="flex items-center gap-2 px-6 py-1.5 bg-gray-700 text-white rounded font-bold hover:bg-red-600 transition-all shadow-sm">
                        <TbDoorExit size={18} /> ออก
                    </button>
                </div>
            </div>

            {/* Product Search Modal */}
            {isSearchOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                        {/* Modal Header */}
                        <div className="bg-[#f8fafc] border-b border-gray-200 px-6 py-4 flex justify-between items-center">
                            <h2 className="text-lg font-black text-gray-800">สอบถามข้อมูลสินค้า (อะไหล่/ของแถม)</h2>
                            <button onClick={() => setIsSearchOpen(false)} className="text-gray-400 hover:text-red-500 transition-colors">
                                <TbPlus className="rotate-45" size={24} />
                            </button>
                        </div>

                        {/* Search Bar */}
                        <div className="p-6 bg-gray-50 border-b border-gray-100">
                            <div className="flex gap-4">
                                <div className="w-48">
                                    <select 
                                        value={searchCriteria}
                                        onChange={(e) => setSearchCriteria(e.target.value)}
                                        className="w-full h-10 px-3 py-2 border border-gray-300 rounded-lg text-sm font-bold text-gray-700 outline-none focus:border-orange-500"
                                    >
                                        <option value="name">ชื่อสินค้า</option>
                                        <option value="code">รหัสสินค้า</option>
                                        <option value="category">ประเภท</option>
                                        <option value="vendor">ผู้จำหน่าย</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative">
                                    <input 
                                        type="text"
                                        placeholder="พิมพ์คำค้นหาแล้วกดปุ่ม ค้นหา..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                        className="w-full h-10 pl-10 pr-4 border border-gray-300 rounded-lg text-sm outline-none focus:border-orange-500"
                                    />
                                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                </div>
                                <button 
                                    onClick={handleSearch}
                                    className="h-10 px-6 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-all shadow-md flex items-center gap-2"
                                >
                                    <TbSearch size={18} /> ค้นหา
                                </button>
                            </div>
                        </div>

                        {/* Results Table */}
                        <div className="flex-1 overflow-auto p-4">
                            <table className="w-full border-collapse">
                                <thead className="sticky top-0 bg-white z-10 shadow-[0_1px_0_0_#e2e8f0]">
                                    <tr className="text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                        <th className="px-4 py-3">รหัสสินค้า</th>
                                        <th className="px-4 py-3">ชื่อสินค้า</th>
                                        <th className="px-4 py-3">ประเภท</th>
                                        <th className="px-4 py-3 text-right">สต๊อก</th>
                                        <th className="px-4 py-3 text-right">ราคา</th>
                                        <th className="px-4 py-3">ตำแหน่ง</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm font-bold text-gray-700">
                                    {searchResults.map(product => (
                                            <tr 
                                                key={product.code}
                                                onClick={() => setSelectedProductCode(product.code)}
                                                onDoubleClick={() => {
                                                    handleCodeChange(product.code);
                                                    setIsSearchOpen(false);
                                                }}
                                                className={`border-b border-gray-50 hover:bg-orange-50 cursor-pointer transition-colors group ${selectedProductCode === product.code ? 'bg-orange-100/50' : ''}`}
                                            >
                                                <td className="px-4 py-3 text-orange-600">{product.code}</td>
                                                <td className="px-4 py-3 text-gray-800">{product.name}</td>
                                                <td className="px-4 py-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${product.category === 'ของแถม' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                                        {product.category}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-right font-black text-gray-900">{product.stock}</td>
                                                <td className="px-4 py-3 text-right text-gray-600">{product.price.toLocaleString()}</td>
                                                <td className="px-4 py-3 text-gray-400 font-medium">{product.location}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                            {hasSearched && searchResults.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                    <TbSearch size={48} className="mb-2 opacity-20" />
                                    <p>ไม่พบข้อมูลสินค้าที่ค้นหา</p>
                                </div>
                            )}
                            {!hasSearched && (
                                <div className="flex flex-col items-center justify-center py-12 text-gray-400">
                                    <TbSearch size={48} className="mb-2 opacity-20" />
                                    <p className="text-sm">กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล</p>
                                    <p className="text-[10px] mt-1 italic">ดับเบิลคลิกที่รายการสินค้าเพื่อเลือก</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center">
                            <p className="text-xs font-bold text-gray-500">
                                {searchResults.length} รายการ — <span className="text-orange-500">ดับเบิลคลิกเพื่อเลือก</span>
                            </p>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setIsSearchOpen(false)}
                                    className="px-6 py-2 bg-white border border-gray-300 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all"
                                >
                                    ยกเลิก
                                </button>
                                <button 
                                    onClick={() => {
                                        if (selectedProductCode) {
                                            handleCodeChange(selectedProductCode);
                                            setIsSearchOpen(false);
                                        }
                                    }}
                                    disabled={!selectedProductCode}
                                    className={`px-8 py-2 rounded-lg text-sm font-bold transition-all ${selectedProductCode ? 'bg-orange-600 text-white hover:bg-orange-700' : 'bg-gray-100 text-gray-300 cursor-not-allowed'}`}
                                >
                                    ตกลง
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductSalesPage;