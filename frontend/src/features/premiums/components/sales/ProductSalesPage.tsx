import React, { useState, useMemo } from 'react';
import { 
    TbCheck, 
    TbPrinter, TbHistory, TbQuestionMark, TbDoorExit, TbSearch, TbPlus, TbTrash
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
    const [activeTab, setActiveTab] = useState<'form' | 'items'>('form');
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
        discount: 0
    });

    const products: Product[] = [
        { code: 'SP-DID-428', name: 'โซ่ DID 428H (132 ข้อ)', category: 'ชุดส่งกำลัง', compatibility: 'Wave, Dream, MSX', stock: 25, price: 650, cost: 480, location: 'A1-04', vendor: 'บจก. ดีไอดี ไทย', receiveDate: '2024-04-10' },
        { code: 'SP-BRK-W125', name: 'ผ้าเบรกหน้า (แท้ศูนย์)', category: 'ระบบเบรก', compatibility: 'Wave 125, MSX, PCX', stock: 4, price: 220, cost: 145, location: 'B2-11', vendor: 'AP Honda', receiveDate: '2024-04-15' }
    ];

    const handleCodeChange = (code: string) => {
        setEntryForm(prev => ({ ...prev, code }));
        const found = products.find(p => p.code === code);
        if (found) {
            setEntryForm(prev => ({
                ...prev,
                name: found.name,
                price: found.price,
                category: found.category,
                cost: found.cost
            }));
        }
    };

    const addToCart = () => {
        if (!entryForm.code || entryForm.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสสินค้าและจำนวน', 'warning');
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
        setEntryForm({ code: '', qty: 1, price: 0, name: '', category: 'ชุดส่งกำลัง', cost: 0, discount: 0 });
    };

    const subTotal = useMemo(() => cart.reduce((sum: number, item: SaleItem) => sum + item.total, 0), [cart]);
    const vat = headerForm.vatType === 'exclude' ? subTotal * 0.07 : 0;

    const Label = ({ children }: { children: React.ReactNode }) => (
        <label className="text-sm font-bold text-gray-700 whitespace-nowrap min-w-[120px] text-right">{children}</label>
    );

    const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none font-medium text-gray-800"
        />
    );

    return (
        <div className="fixed inset-0 bg-[#eef2f5] flex flex-col font-sans">
            {/* Window Header */}
            <div className="bg-[#f1f3f4] border-b border-gray-300 px-4 py-2 flex justify-between items-center">
                <h1 className="text-sm font-bold text-gray-700">บันทึกขายสินค้า / บริการหน้าร้าน</h1>
                <button onClick={() => onBack?.()} className="text-gray-400 hover:text-red-500 transition-colors">
                    <TbDoorExit size={20} />
                </button>
            </div>

            {/* Tab Navigation */}
            <div className="bg-white border-b border-gray-200 flex px-1 pt-1">
                <button 
                    onClick={() => setActiveTab('form')}
                    className={`px-6 py-2 text-sm font-bold transition-all border-t-4 ${activeTab === 'form' ? 'bg-white border-orange-500 text-orange-600' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                >
                    ข้อมูลการขาย
                </button>
                <button 
                    onClick={() => setActiveTab('items')}
                    className={`px-6 py-2 text-sm font-bold transition-all border-t-4 ${activeTab === 'items' ? 'bg-white border-orange-500 text-orange-600' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                >
                    รายการสินค้า ({cart.length})
                </button>
            </div>

            {/* Main Content Area */}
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
                                <input 
                                    value={entryForm.code}
                                    onChange={e => handleCodeChange(e.target.value)}
                                    placeholder="รหัส หรือ สแกน..."
                                    className="flex-1 px-3 py-1.5 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none font-bold text-orange-600 bg-orange-50/30"
                                />
                                <button onClick={addToCart} className="bg-orange-500 text-white px-4 py-1.5 rounded text-sm font-bold hover:bg-orange-600 transition-colors flex items-center gap-2">
                                    <TbPlus size={16} /> เพิ่ม
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Label>จำนวน</Label>
                            <Input type="number" value={entryForm.qty} onChange={e => setEntryForm({...entryForm, qty: parseInt(e.target.value) || 0})} />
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

                    {/* Right Column: Status & Payment (Matching the red box and radio buttons) */}
                    <div className="w-full lg:w-80 space-y-4">
                        <div className="bg-red-50 border border-red-200 p-4 rounded text-center">
                            <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1">เลขที่ใบเสร็จ</p>
                            <p className="text-xl font-bold text-red-600">{headerForm.invoiceNo}</p>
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

                {/* Bottom Table Section (Only visible if Items tab or always below for ERP feel) */}
                <div className="bg-white border border-gray-300 rounded shadow-sm flex-1 flex flex-col overflow-hidden">
                    <div className="bg-gray-100 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">รายการสินค้าที่ขาย</span>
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
                                        <td className="px-4 py-2 border-r border-gray-200 font-bold text-gray-700">{item.code}</td>
                                        <td className="px-4 py-2 border-r border-gray-200 font-medium">{item.name}</td>
                                        <td className="px-4 py-2 border-r border-gray-200 text-right font-bold">{item.qty}</td>
                                        <td className="px-4 py-2 border-r border-gray-200 text-right font-medium">{item.price.toLocaleString()}</td>
                                        <td className="px-4 py-2 border-r border-gray-200 text-right text-red-500">0.00</td>
                                        <td className="px-4 py-2 text-right font-bold text-gray-800">{item.total.toLocaleString()}</td>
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

            {/* Bottom Action Bar (Matching the screenshot's dark bar) */}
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
                    <button className="flex items-center gap-2 px-6 py-1.5 bg-gray-600 text-white rounded font-bold hover:bg-gray-500 transition-all shadow-sm">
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
        </div>
    );
};

export default ProductSalesPage;


