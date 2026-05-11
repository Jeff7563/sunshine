/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ทำหน้าที่จัดการการขายสินค้าพรีเมียม อะไหล่ และงานบริการหน้าเคาน์เตอร์ (Point of Sale)
 * คุณสมบัติหลัก:
 * 1. ระบบจัดการตะกร้าสินค้า (Cart Management) รองรับการเพิ่ม/ลบรายการก่อนบันทึก
 * 2. ค้นหาและดึงประวัติลูกค้า (Customer Profile & History) เพื่อตรวจสอบรุ่นรถและของแถมที่เคยได้รับ
 * 3. ระบบคำนวณภาษี (VAT) และประเภทการชำระเงิน (เงินสด/เครดิต)
 * 4. ระบบสอบถามรายการขายย้อนหลัง (Inquiry) พร้อมดึงข้อมูลกลับมาแก้ไขหรือดูรายละเอียด
 * 5. เชื่อมโยงกับฐานข้อมูลสต็อกพรีเมียมและอะไหล่แบบ Real-time
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    TbX, 
    TbSearch, TbPlus, TbTrash, TbBuildingStore, TbUser, 
    TbFileText, TbLayoutGrid, TbReceipt, TbFolder
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader } from '../../../stock/components';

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

// Helper Components (Moved outside to prevent re-creation and focus loss)
const FormRow = ({ label, children, btnIcon: BtnIcon, onBtnClick }: any) => (
    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 group">
        <label className="text-sm font-bold text-slate-600 md:w-36 lg:w-44 shrink-0">{label}</label>
        <div className="flex-1 flex">
            {children}
            {BtnIcon && (
                <button
                    onClick={onBtnClick}
                    className="flex items-center justify-center px-3.5 bg-orange-500 hover:bg-orange-600 text-white rounded-r-xl transition-all shadow-sm active:scale-95 shrink-0"
                >
                    <BtnIcon size={18} />
                </button>
            )}
        </div>
    </div>
);

const InputNew = ({ hasBtn, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { hasBtn?: boolean }) => (
    <input 
        {...props}
        className={`w-full px-4 py-2.5 text-sm font-black text-slate-700 outline-none transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden ${
            hasBtn
                ? (props.readOnly ? 'rounded-l-xl border border-r-0 bg-slate-50 text-slate-500 border-slate-100 border-dashed' : 'rounded-l-xl border border-r-0 border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm')
                : (props.readOnly ? 'rounded-xl bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm')
        }`}
    />
);

interface ProductSalesPageProps {
    onBack?: () => void;
}

const ProductSalesPage: React.FC<ProductSalesPageProps> = ({ onBack }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'form' | 'items' | 'vendor'>('form');
    const [cart, setCart] = useState<SaleItem[]>([]);
    
    // Helper to handle back navigation
    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate('/premiums');
        }
    };
    
    // Main Form State (ข้อมูลเดิมห้ามเปลี่ยน)
    const [headerForm, setHeaderForm] = useState({
        customerName: 'สมชาย สายลม',
        customerId: 'CUST-001',
        saleDate: new Date().toISOString().split('T')[0],
        invoiceNo: 'INV-260400042',
        paymentMethod: 'credit',
        vatType: 'exclude',
        vatRate: 7,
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

    const [isProductSearchOpen, setIsProductSearchOpen] = useState(false);
    const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Product[]>([]);

    const MOCK_INQUIRY_RECORDS = [
        { id: 1, docNo: 'INV-260400042', date: '2024-04-11', customer: 'สมชาย สายลม', total: 1250, status: 'ชำระแล้ว' },
        { id: 2, docNo: 'INV-260400041', date: '2024-04-10', customer: 'วิชัย รักดี', total: 850, status: 'ชำระแล้ว' },
        { id: 3, docNo: 'INV-260400040', date: '2024-04-09', customer: 'พรเทพ สุขใจ', total: 2400, status: 'รอดำเนินการ' },
    ];

    const MOCK_CUSTOMERS = [
        { 
            id: 'CUST-001', 
            name: 'พระเจ้า จอร์จ', 
            tel: '081-234-5678', 
            bikeModel: 'Honda Wave 125i (2024)',
            lastPurchase: '2024-04-10',
            premiums: ['หมวกกันน็อก Index', 'เสื้อแจ็คเก็ต Sunshine']
        },
        { 
            id: 'CUST-002', 
            name: 'พระนเรศวร', 
            tel: '089-876-5432', 
            bikeModel: 'Yamaha Grand Filano',
            lastPurchase: '2024-03-25',
            premiums: ['พวงกุญแจหนัง']
        },
        { 
            id: 'CUST-003', 
            name: 'พระเครื่อง อัดกรอบ', 
            tel: '085-555-1212', 
            bikeModel: 'Honda PCX 160',
            lastPurchase: '2024-04-15',
            premiums: ['ถุงมือขี่รถ', 'น้ำมันเครื่อง 1L']
        },
    ];

    const products: Product[] = [
        { code: 'SP-DID-428', name: 'โซ่ DID 428H (132 ข้อ)', category: 'ชุดส่งกำลัง', compatibility: 'Wave, Dream, MSX', stock: 25, price: 650, cost: 480, location: 'A1-04', vendor: 'บจก. ดีไอดี ไทย', receiveDate: '2024-04-10' },
        { code: 'SP-BRK-W125', name: 'ผ้าเบรกหน้า (แท้ศูนย์)', category: 'ระบบเบรก', compatibility: 'Wave 125, MSX, PCX', stock: 4, price: 220, cost: 145, location: 'B2-11', vendor: 'AP Honda', receiveDate: '2024-04-15' },
        { code: 'GF-HELM-01', name: 'หมวกกันน็อก Index (สีดำ)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 12, price: 850, cost: 450, location: 'G1-01', vendor: 'Index Thailand', receiveDate: '2024-04-20' },
        { code: 'GF-JACK-02', name: 'เสื้อแจ็คเก็ต Sunshine (L)', category: 'ของแถม', compatibility: 'ทุกรุ่น', stock: 50, price: 450, cost: 220, location: 'G2-05', vendor: 'Sunshine Factory', receiveDate: '2024-04-22' },
        { code: 'SP-OIL-1L', name: 'น้ำมันเครื่อง 4T (1 ลิตร)', category: 'ของเหลว', compatibility: 'รถมอเตอร์ไซค์ 4 จังหวะ', stock: 100, price: 160, cost: 110, location: 'S1-01', vendor: 'Castrol Thailand', receiveDate: '2024-04-25' },
        { code: 'GF-POT-2Y', name: 'กาน้ำร้อน (1 ลิตร)', category: 'ของแถม', compatibility: 'คาซาวากิ', stock: 800, price: 160, cost: 85, location: 'G3-02', vendor: 'Castrol Thailand', receiveDate: '2024-04-27' },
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

    const handleSearch = () => {
        const term = searchQuery.toLowerCase();
        const filtered = products.filter(p => {
            return p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term);
        });
        setSearchResults(filtered);
    };

    return (
        <>
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
                <StickyFormHeader 
                    title="บันทึกขายสินค้า / บริการหน้าร้าน"
                    icon={TbReceipt}
                    onBack={handleBack}
                    onSave={() => {
                        if (cart.length === 0) return void Swal.fire('ตะกร้าว่าง', 'กรุณาเพิ่มสินค้าก่อนบันทึก', 'warning');
                        void Swal.fire({
                            title: 'ยืนยันการบันทึก',
                            text: 'คุณต้องการบันทึกรายการขายนี้ใช่หรือไม่?',
                            icon: 'question',
                            showCancelButton: true,
                            confirmButtonColor: '#ea580c',
                            confirmButtonText: 'บันทึกรายการ'
                        }).then((result) => {
                            if (result.isConfirmed) {
                                void Swal.fire('สำเร็จ', 'บันทึกรายการขายเรียบร้อยแล้ว', 'success');
                                setCart([]);
                            }
                        });
                    }}
                    onExit={handleBack}
                    onNew={() => {
                        setCart([]);
                        setHeaderForm({
                            customerName: '',
                            customerId: '',
                            saleDate: new Date().toISOString().split('T')[0],
                            invoiceNo: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
                            paymentMethod: 'cash',
                            vatType: 'exclude',
                            vatRate: 7,
                            isItemDiscountBaht: true,
                            remark: '',
                            branch: 'RT',
                            salesPerson: 'SP137'
                        });
                    }}
                    onInquiry={() => setShowInquiryModal(true)}
                    recorderName={headerForm.salesPerson}
                    recordDate={headerForm.saleDate}
                    docNo={headerForm.invoiceNo}
                    docLabel="เลขที่ใบกำกับ/ใบเสร็จ"
                    topOffset="top-[64px]"
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ขายสินค้า/บริการ' },
                        { label: 'แบบฟอร์มบันทึก', active: true }
                    ]}
                />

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
                            className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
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
                                            <TbUser size={32} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">บันทึกข้อมูลการขาย / บริการ</h2>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Customer Information & Sales Header</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                        <FormRow label="สาขาที่รับสินค้า" btnIcon={TbFolder} onBtnClick={() => {}}>
                                            <InputNew hasBtn value={headerForm.branch} readOnly />
                                        </FormRow>
                                        <FormRow label="เลขที่ P/O" btnIcon={TbFolder} onBtnClick={() => {}}>
                                            <InputNew hasBtn placeholder="ระบุเลขที่ P/O..." />
                                        </FormRow>
                                        <FormRow label="พนักงานรับ" btnIcon={TbFolder} onBtnClick={() => {}}>
                                            <InputNew hasBtn value={headerForm.salesPerson} readOnly />
                                        </FormRow>
                                        <FormRow label="เลขที่ใบส่งของ">
                                            <InputNew placeholder="" />
                                        </FormRow>
                                        <FormRow label="เลขที่ใบกำกับ">
                                            <InputNew value={headerForm.invoiceNo} onChange={e => setHeaderForm({...headerForm, invoiceNo: e.target.value})} />
                                        </FormRow>
                                        <FormRow label="เครดิต (วัน)">
                                            <InputNew type="number" defaultValue={0} />
                                        </FormRow>
                                        <FormRow label="รหัสสินค้า" btnIcon={TbSearch} onBtnClick={() => {
                                            setSearchQuery('');
                                            setSearchResults([]);
                                            setIsProductSearchOpen(true);
                                        }}>
                                            <InputNew hasBtn value={entryForm.code} placeholder="ระบุรหัสสินค้าหรือค้นหา..." onChange={e => handleCodeChange(e.target.value)} />
                                        </FormRow>
                                        <FormRow label="ชื่อสินค้า">
                                            <InputNew value={entryForm.name} readOnly placeholder="ชื่อสินค้าจะปรากฏที่นี่..." />
                                        </FormRow>
                                        <FormRow label="จำนวนที่ขาย">
                                            <InputNew type="number" value={entryForm.qty} onChange={e => setEntryForm({...entryForm, qty: parseInt(e.target.value) || 0})} />
                                        </FormRow>
                                        <FormRow label="ราคาขาย (บาท)">
                                            <InputNew type="number" value={entryForm.price} onChange={e => setEntryForm({...entryForm, price: parseFloat(e.target.value) || 0})} />
                                        </FormRow>
                                        <FormRow label="รหัสลูกค้า" btnIcon={TbSearch} onBtnClick={() => setIsCustomerSearchOpen(true)}>
                                            <InputNew hasBtn value={headerForm.customerId} placeholder="ค้นหาหรือระบุรหัสลูกค้า..." onChange={e => setHeaderForm({...headerForm, customerId: e.target.value})} />
                                        </FormRow>
                                        <FormRow label="ชื่อลูกค้า">
                                            <InputNew value={headerForm.customerName} readOnly placeholder="ระบุชื่อลูกค้า..." />
                                        </FormRow>
                                        <FormRow label="เอกสารอ้างอิง">
                                            <InputNew placeholder="" />
                                        </FormRow>
                                        <FormRow label="วันที่ส่งของ">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="วันที่ใบกำกับ">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="วันที่รับใบกำกับ">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="วัน DUE">
                                            <InputNew type="date" />
                                        </FormRow>
                                        <FormRow label="อัตราภาษี (%)">
                                            <div className="flex gap-2 w-full">
                                                {[0, 3, 5, 7].map(v => (
                                                    <button 
                                                        key={v}
                                                        type="button"
                                                        onClick={() => setHeaderForm({...headerForm, vatRate: v})}
                                                        className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${headerForm.vatRate === v ? 'bg-orange-600 text-white shadow-lg shadow-orange-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                                    >
                                                        {v}%
                                                    </button>
                                                ))}
                                            </div>
                                        </FormRow>
                                    </div>

                                    <div className="mt-14 pt-10 border-t border-slate-50 flex justify-end relative z-10">
                                        <button 
                                            type="button"
                                            onClick={addToCart} 
                                            className="px-12 py-4 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3 active:scale-95"
                                        >
                                            <TbPlus size={22} /> เพิ่มรายการลงในตะกร้า
                                        </button>
                                    </div>
                                </div>
                            ) : activeTab === 'items' ? (
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
                                    <div className="px-10 py-8 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-white rounded-xl shadow-sm text-orange-600 border border-orange-100">
                                                <TbLayoutGrid size={24} />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-800 uppercase tracking-tight">รายการสินค้าในตะกร้า</h3>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Itemized Sales List</p>
                                            </div>
                                        </div>
                                        <span className="bg-orange-600 text-white px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-orange-200">{cart.length} รายการ</span>
                                    </div>
                                    <div className="flex-1 overflow-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-slate-50/30 text-slate-400 text-[10px] font-bold uppercase tracking-wider border-b border-slate-100 sticky top-0 bg-white z-10">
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
                                                        <td className="px-10 py-5 text-center font-bold text-slate-300">{idx + 1}</td>
                                                        <td className="px-6 py-5 font-bold text-orange-600">{item.code}</td>
                                                        <td className="px-6 py-5 font-bold text-slate-700">{item.name}</td>
                                                        <td className="px-6 py-5 text-right font-bold text-slate-900 bg-slate-50/30">{item.qty}</td>
                                                        <td className="px-6 py-5 text-right font-bold text-slate-600">{item.price.toLocaleString()}</td>
                                                        <td className="px-6 py-5 text-right text-rose-500 font-bold">0.00</td>
                                                        <td className="px-6 py-5 text-right font-bold text-slate-900 bg-orange-50/10">{item.total.toLocaleString()}</td>
                                                        <td className="px-6 py-5 text-center">
                                                            <button onClick={() => setCart(cart.filter(c => c.id !== item.id))} className="p-2.5 bg-white border border-slate-100 text-slate-300 hover:text-rose-500 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                                                <TbTrash size={18} />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {cart.length === 0 && (
                                                    <tr>
                                                        <td colSpan={8} className="py-32 text-center">
                                                            <div className="flex flex-col items-center gap-4 text-slate-200">
                                                                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                                                                    <TbLayoutGrid size={40} className="opacity-20" />
                                                                </div>
                                                                <p className="text-sm font-bold uppercase tracking-[0.2em] italic text-slate-300">ยังไม่มีรายการสินค้าในตะกร้า</p>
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
                                    <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">ข้อมูลผู้จัดจำหน่าย</h3>
                                    <p className="text-sm text-slate-400 font-bold max-w-xs mx-auto italic underline decoration-slate-200 underline-offset-4 tracking-wide">กรุณาเลือกรหัสสินค้าเพื่อตรวจสอบข้อมูลผู้จำหน่ายหลัก</p>
                                </div>
                            )}
                        </div>

                        {/* Right Section: Summary & Settings */}
                        <div className="lg:col-span-4 flex flex-col gap-10">
                            <div className="bg-[#fffbf2] border border-orange-200 shadow-xl shadow-orange-100/50 rounded-[32px] p-10 flex flex-col space-y-10 relative overflow-hidden text-left">
                                <div className="absolute top-0 right-0 p-6 text-orange-200/40 pointer-events-none">
                                    <TbReceipt size={100} />
                                </div>

                                <div className="space-y-2 pb-6 border-b border-orange-200/60 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">เลขที่ใบกำกับ/ใบเสร็จ</p>
                                    <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none mb-4">{headerForm.invoiceNo}</p>
                                    
                                    <div className="pt-4 border-t border-orange-200/30">
                                        <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">ยอดรวมสุทธิ (Inc. VAT)</p>
                                        <p className="text-2xl font-black text-slate-800 tracking-tight">
                                            ฿{(cart.reduce((sum, item) => sum + item.total, 0) * (1 + headerForm.vatRate / 100)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                                        <TbUser size={14} /> ประเภทการชำระ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                                        <button 
                                            type="button"
                                            onClick={() => setHeaderForm({...headerForm, paymentMethod: 'cash'})}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'cash' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            เงินสด
                                        </button>
                                        <button 
                                            type="button"
                                            onClick={() => setHeaderForm({...headerForm, paymentMethod: 'credit'})}
                                            className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'credit' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                                        >
                                            เครดิต
                                        </button>
                                    </div>
                                </div>

                                <button 
                                    type="button"
                                    onClick={() => setIsCustomerSearchOpen(true)}
                                    className="w-full py-4 bg-orange-50 text-orange-600 border border-orange-200 rounded-2xl text-sm font-bold hover:bg-orange-100 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10"
                                >
                                    <TbUser size={20} /> ค้นหา / ดึงประวัติลูกค้า
                                </button>
                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* Product Search Modal */}
            {isProductSearchOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsProductSearchOpen(false)} />
                    <div className="relative w-full max-w-6xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-2xl font-bold text-slate-800 tracking-tight">ค้นหารายการสินค้า / ของแถม</h3>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Inventory & Premium Selection</p>
                            </div>
                            <button onClick={() => setIsProductSearchOpen(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-10 bg-white space-y-8">
                            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        type="text"
                                        placeholder="พิมพ์ชื่อสินค้า หรือรหัส..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                    />
                                </div>
                                <button onClick={handleSearch} className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm max-h-[400px] overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-5">รหัสสินค้า</th>
                                            <th className="px-6 py-5">ชื่อสินค้า</th>
                                            <th className="px-6 py-5 text-right">สต๊อก</th>
                                            <th className="px-6 py-5 text-right">ราคา</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {searchResults.map(product => (
                                            <tr 
                                                key={product.code}
                                                onDoubleClick={() => {
                                                    handleCodeChange(product.code);
                                                    setIsProductSearchOpen(false);
                                                }}
                                                className="border-b border-slate-50 hover:bg-orange-50/50 cursor-pointer transition-all group"
                                            >
                                                <td className="px-6 py-5 text-orange-600 font-bold">{product.code}</td>
                                                <td className="px-6 py-5 text-slate-800 font-bold">{product.name}</td>
                                                <td className="px-6 py-5 text-right font-bold text-slate-900">{product.stock}</td>
                                                <td className="px-6 py-5 text-right text-slate-500">{product.price.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Customer Search & History Modal */}
            {isCustomerSearchOpen && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setIsCustomerSearchOpen(false)} />
                    <div className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                        <div className="p-10 bg-[#1a1a1a] flex justify-between items-center text-white">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 bg-[#2a2a2a] rounded-2xl flex items-center justify-center text-orange-500 border border-orange-500/20">
                                    <TbUser size={32} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold tracking-tight text-white">ค้นหาและประวัติลูกค้า</h3>
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Customer Profile & Purchase History</p>
                                </div>
                            </div>
                            <button onClick={() => setIsCustomerSearchOpen(false)} className="p-2 text-slate-400 hover:text-white transition-colors">
                                <TbX size={28} />
                            </button>
                        </div>

                        <div className="p-10 bg-white space-y-8">
                            <div className="relative">
                                <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                                <input 
                                    type="text"
                                    placeholder="ค้นหาชื่อลูกค้า, เบอร์โทรศัพท์ หรือรหัส..."
                                    className="w-full pl-14 pr-6 py-5 bg-slate-50 border border-slate-100 rounded-3xl text-lg font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-inner"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {MOCK_CUSTOMERS.filter(c => c.name.includes(searchQuery) || c.id.includes(searchQuery)).map(customer => (
                                    <div 
                                        key={customer.id} 
                                        className="group bg-white border border-slate-100 p-8 rounded-[32px] hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/30 transition-all cursor-pointer relative overflow-hidden active:scale-95"
                                        onClick={() => {
                                            setHeaderForm({...headerForm, customerId: customer.id, customerName: customer.name});
                                            setIsCustomerSearchOpen(false);
                                            void Swal.fire({
                                                title: `<span className="text-xl font-bold">ดึงข้อมูลสำเร็จ</span>`,
                                                html: `
                                                    <div className="flex flex-col gap-4 mt-4 text-left p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center font-bold">
                                                                <TbUser size={20} />
                                                            </div>
                                                            <div>
                                                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">ลูกค้า</p>
                                                                <p className="text-sm font-bold text-slate-700">${customer.name}</p>
                                                            </div>
                                                        </div>
                                                        <div className="pl-[52px]">
                                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">รุ่นรถมอเตอร์ไซค์</p>
                                                            <p className="text-sm font-bold text-orange-600">${customer.bikeModel}</p>
                                                        </div>
                                                        <div className="pl-[52px]">
                                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">ของแถมที่เคยได้</p>
                                                            <p className="text-xs font-bold text-slate-500">${customer.premiums.join(', ')}</p>
                                                        </div>
                                                    </div>
                                                    <p className="mt-6 text-xs font-bold text-slate-400 text-center italic underline decoration-slate-200">ตรวจสอบข้อมูลและเลือกของแถมเพิ่มเติมได้ที่ช่อง "รหัสสินค้า"</p>
                                                `,
                                                icon: 'success',
                                                confirmButtonColor: '#ea580c',
                                                confirmButtonText: 'รับทราบและทำรายการต่อ'
                                            });
                                        }}
                                    >
                                        <div className="flex flex-col gap-5">
                                            <div className="flex items-center justify-between">
                                                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors shadow-sm">
                                                    <TbUser size={24} />
                                                </div>
                                                <span className="text-[10px] font-bold text-slate-300 group-hover:text-orange-300 uppercase tracking-widest">{customer.id}</span>
                                            </div>
                                            <div>
                                                <h4 className="text-xl font-bold text-slate-800 group-hover:text-orange-600 transition-colors mb-1">{customer.name}</h4>
                                                <p className="text-xs font-bold text-slate-400 mb-3">{customer.tel}</p>
                                                
                                                <div className="bg-slate-50 rounded-2xl p-4 space-y-3 border border-slate-100 group-hover:bg-white group-hover:border-orange-100 transition-all">
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">รุ่นรถที่ครอบครอง</p>
                                                        <p className="text-xs font-bold text-slate-700">{customer.bikeModel}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">ของแถมที่เคยได้รับ</p>
                                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                                            {customer.premiums.map((p, i) => (
                                                                <span key={i} className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-[9px] font-bold text-slate-500">{p}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="pt-4 border-t border-slate-50 flex justify-between items-end">
                                                <div>
                                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-tighter">ซื้อล่าสุด</p>
                                                    <p className="text-xs font-bold text-slate-600">{customer.lastPurchase}</p>
                                                </div>
                                                <button type="button" className="bg-orange-600 text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-orange-100 opacity-0 group-hover:opacity-100 transition-all">เลือกข้อมูล</button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Receipt & Payment Modal */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[160] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        {/* Dark Header */}
                        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-orange-500/40">
                                    <TbFolder size={22} className="text-orange-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight">สอบถามรายการขาย / ใบเสร็จ</h3>
                                    <p className="text-[11px] text-slate-400 mt-0.5">กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ</p>
                                </div>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="text-slate-400 hover:text-white transition-colors p-1">
                                <TbX size={22} />
                            </button>
                        </div>
                        {/* Orange top-border line */}
                        <div className="h-[3px] bg-orange-500" />

                        <div className="p-0 bg-white text-left">
                            {/* Search Row */}
                            <div className="flex items-center gap-4 px-8 py-6 border-b border-slate-100">
                                <span className="text-sm font-bold text-slate-500 shrink-0">ค้นหาตาม</span>
                                <select 
                                    className="h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[200px]"
                                    value={inquirySearchType}
                                    onChange={(e) => setInquirySearchType(e.target.value)}
                                >
                                    <option value="docNo">เลขที่ใบเสร็จ</option>
                                    <option value="date">วันที่ขาย</option>
                                    <option value="customer">ชื่อลูกค้า</option>
                                </select>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        autoFocus
                                        className="w-full h-11 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                        placeholder="พิมพ์คำค้นหา..." 
                                        value={inquirySearch}
                                        onChange={(e) => setInquirySearch(e.target.value)}
                                    />
                                </div>
                                <button className="h-11 px-10 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                                        <tr className="divide-x divide-slate-50">
                                            <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'docNo' ? 'bg-orange-50/60 text-orange-600' : ''}`}>เลขที่ใบเสร็จ</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'date' ? 'bg-orange-50/60 text-orange-600' : ''}`}>วันที่ขาย</th>
                                            <th className={`px-6 py-6 ${inquirySearchType === 'customer' ? 'bg-orange-50/60 text-orange-600' : ''}`}>รายชื่อลูกค้า</th>
                                            <th className="px-6 py-6 text-right">ยอดเงินรวม</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                                        {MOCK_INQUIRY_RECORDS.filter(r => 
                                            r.docNo.toLowerCase().includes(inquirySearch.toLowerCase()) || 
                                            r.customer.toLowerCase().includes(inquirySearch.toLowerCase())
                                        ).map((r, index) => (
                                            <tr 
                                                key={index} 
                                                className="hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50" 
                                                onDoubleClick={() => {
                                                    // Mock load logic
                                                    setHeaderForm(prev => ({
                                                        ...prev,
                                                        invoiceNo: r.docNo,
                                                        customerName: r.customer,
                                                        saleDate: r.date
                                                    }));
                                                    setShowInquiryModal(false);
                                                }}
                                            >
                                                <td className="px-6 py-5 text-center text-slate-400">{index + 1}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'docNo' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.docNo}</td>
                                                <td className={`px-6 py-5 font-medium ${inquirySearchType === 'date' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-500'}`}>{r.date}</td>
                                                <td className={`px-6 py-5 font-bold ${inquirySearchType === 'customer' ? 'bg-orange-50/40 text-orange-600' : 'text-slate-800'}`}>{r.customer}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">฿{r.total.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
                                    {MOCK_INQUIRY_RECORDS.length} รายการ — <span className="text-slate-500 italic">ดับเบิลคลิกเพื่อเลือก</span>
                                </span>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">ยกเลิก</button>
                                    <button 
                                        onClick={() => setShowInquiryModal(false)}
                                        className="px-12 py-4 bg-orange-100 text-orange-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-orange-200 transition-all active:scale-95 shadow-sm"
                                    >
                                        ตกลง
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default ProductSalesPage;