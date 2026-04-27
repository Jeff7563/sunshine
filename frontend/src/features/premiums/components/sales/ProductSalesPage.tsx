import React, { useState, useMemo } from 'react';
import { 
    TbSearch, TbShoppingCart, TbPlus, TbTrash, TbPrinter, 
    TbLayoutGrid, TbListDetails, TbScan, TbChartBar, 
    TbBell, TbPackage, TbMapPin, TbTruck, TbTag
} from 'react-icons/tb';
import { FaBoxOpen, FaUserCircle, FaMoneyBillWave } from 'react-icons/fa';
import Swal from 'sweetalert2';

interface SaleItem {
    id: string;
    code: string;
    name: string;
    qty: number;
    price: number;
    discount: number;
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

const ProductSalesPage: React.FC = () => {
    const [search, setSearch] = useState('');
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [customerName, setCustomerName] = useState('ลูกค้าทั่วไป');
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'credit'>('cash');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Enhanced Mock Data
    const products: Product[] = [
        { 
            code: 'SP-DID-428', 
            name: 'โซ่ DID 428H (132 ข้อ)', 
            category: 'ชุดส่งกำลัง', 
            compatibility: 'Wave, Dream, MSX', 
            stock: 25, 
            price: 650, 
            cost: 480, 
            location: 'A1-04', 
            vendor: 'บจก. ดีไอดี ไทย', 
            receiveDate: '2024-04-10' 
        },
        { 
            code: 'SP-BRK-W125', 
            name: 'ผ้าเบรกหน้า (แท้ศูนย์)', 
            category: 'ระบบเบรก', 
            compatibility: 'Wave 125, MSX, PCX', 
            stock: 4, 
            price: 220, 
            cost: 145, 
            location: 'B2-11', 
            vendor: 'AP Honda', 
            receiveDate: '2024-04-15' 
        },
        { 
            code: 'SP-BTT-5A', 
            name: 'แบตเตอรี่ 5A ยัวซ่า', 
            category: 'ระบบไฟ', 
            compatibility: 'มอเตอร์ไซค์ขนาดเล็กทั่วไป', 
            stock: 12, 
            price: 580, 
            cost: 420, 
            location: 'C1-02', 
            vendor: 'บจก. ยัวซ่า แบตเตอรี่', 
            receiveDate: '2024-04-20' 
        },
        { 
            code: 'GF-HMT-FL', 
            name: 'หมวกกันน็อก Index Full Face', 
            category: 'ของแถม/อุปกรณ์เสริม', 
            compatibility: 'Universal', 
            stock: 2, 
            price: 1200, 
            cost: 850, 
            location: 'DISPLAY-01', 
            vendor: 'Index Helmet', 
            receiveDate: '2024-03-25' 
        },
    ];

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) || 
        p.code.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
    );

    const addToCart = (product: Product) => {
        const existing = cart.find(item => item.code === product.code);
        if (existing) {
            setCart(cart.map(item => 
                item.code === product.code 
                    ? { ...item, qty: item.qty + 1, total: (item.qty + 1) * item.price }
                    : item
            ));
        } else {
            setCart([...cart, {
                id: Date.now().toString(),
                code: product.code,
                name: product.name,
                qty: 1,
                price: product.price,
                discount: 0,
                total: product.price
            }]);
        }
    };

    const removeFromCart = (id: string) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const subTotal = useMemo(() => cart.reduce((sum, item) => sum + item.total, 0), [cart]);
    const vat = subTotal * 0.07;
    const grandTotal = subTotal + vat;

    const handleCheckout = () => {
        if (cart.length === 0) {
            void Swal.fire('ตะกร้าว่าง', 'กรุณาเลือกสินค้าก่อนบันทึกการขาย', 'warning');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการขาย?',
            text: `ยอดรวมทั้งสิ้น ${grandTotal.toLocaleString()} บาท`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกและพิมพ์ใบเสร็จ',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                setCart([]);
                void Swal.fire('สำเร็จ', 'บันทึกการขายเรียบร้อยแล้ว', 'success');
            }
        });
    };

    return (
        <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500 bg-gray-50/50 -m-6 p-6">
            {/* Header */}
            <header className="bg-white rounded-[32px] border border-gray-100 p-8 shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-6">
                    <div className="p-4 bg-teal-600 text-white rounded-[24px] shadow-lg shadow-teal-100">
                        <TbShoppingCart size={40} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-gray-800 tracking-tight">ขายสินค้าและอะไหล่</h1>
                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">Point of Sale & Inventory System</p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex gap-2">
                        <button className="flex items-center gap-2 px-5 py-3 bg-indigo-50 text-indigo-600 rounded-2xl font-black text-sm hover:bg-indigo-100 transition-all">
                            <TbChartBar size={20} /> รายงานขาย
                        </button>
                        <button className="flex items-center gap-2 px-5 py-3 bg-amber-50 text-amber-600 rounded-2xl font-black text-sm hover:bg-amber-100 transition-all relative">
                            <TbBell size={20} /> แจ้งเตือน
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">2</span>
                        </button>
                    </div>
                    <div className="h-10 w-px bg-gray-100" />
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">พนักงานผู้ทำรายการ</p>
                            <p className="text-base font-black text-gray-700">สมชาย สายลม</p>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600 font-black">SP</div>
                    </div>
                </div>
            </header>

            <div className="flex flex-col lg:flex-row gap-6 flex-1 overflow-hidden">
                {/* Product Selection Section */}
                <div className="flex-1 flex flex-col gap-6 min-w-0">
                    {/* Search & Tools */}
                    <div className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-4 flex gap-4 items-center">
                        <div className="relative flex-1 group">
                            <TbSearch size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-teal-600 transition-colors" />
                            <input 
                                type="text"
                                placeholder="สแกนบาร์โค้ด หรือ ค้นหาด้วย ชื่อ/รหัสสินค้า/หมวดหมู่..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-14 pr-4 py-4 rounded-[18px] bg-gray-50 border-none focus:ring-2 focus:ring-teal-500/20 outline-none transition-all text-base font-bold text-gray-700"
                            />
                        </div>
                        <button className="flex items-center gap-2 px-6 py-4 bg-teal-600 text-white rounded-[18px] font-black shadow-lg shadow-teal-100 hover:bg-teal-700 active:scale-95 transition-all">
                            <TbScan size={24} /> สแกนบาร์โค้ด
                        </button>
                        <div className="flex bg-gray-100 p-1 rounded-2xl">
                            <button 
                                onClick={() => setViewMode('grid')}
                                className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-white text-teal-600 shadow-sm' : 'text-gray-400'}`}
                            >
                                <TbLayoutGrid size={22} />
                            </button>
                            <button 
                                onClick={() => setViewMode('list')}
                                className={`p-3 rounded-xl transition-all ${viewMode === 'list' ? 'bg-white text-teal-600 shadow-sm' : 'text-gray-400'}`}
                            >
                                <TbListDetails size={22} />
                            </button>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pr-2 pb-6">
                        {filteredProducts.map((product) => (
                            <div 
                                key={product.code}
                                onClick={() => addToCart(product)}
                                className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm hover:border-teal-500 hover:shadow-xl transition-all cursor-pointer group flex flex-col relative overflow-hidden"
                            >
                                {/* Stock Warning Glow */}
                                {product.stock <= 5 && (
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                                )}

                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex flex-col gap-1">
                                        <span className="px-3 py-1 bg-teal-50 text-teal-600 rounded-lg text-[10px] font-black uppercase tracking-wider w-fit">
                                            {product.category}
                                        </span>
                                        <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{product.code}</span>
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${product.stock > 5 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100 animate-pulse'}`}>
                                        {product.stock <= 5 ? 'ใกล้หมด' : 'พร้อมขาย'} : {product.stock}
                                    </span>
                                </div>

                                <h3 className="text-xl font-black text-gray-800 mb-2 leading-tight group-hover:text-teal-600 transition-colors">
                                    {product.name}
                                </h3>
                                
                                <div className="flex items-center gap-2 mb-6">
                                    <TbTag size={14} className="text-gray-400" />
                                    <p className="text-xs font-bold text-gray-400 truncate flex-1">รุ่นที่รองรับ: {product.compatibility}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                    <div className="flex items-center gap-2">
                                        <TbMapPin size={14} className="text-teal-500" />
                                        <span>{product.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <TbTruck size={14} className="text-indigo-500" />
                                        <span className="truncate">{product.vendor}</span>
                                    </div>
                                </div>

                                <div className="mt-auto flex justify-between items-end">
                                    <div>
                                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none mb-1">ราคาขายปลีก</p>
                                        <p className="text-3xl font-black text-gray-800 group-hover:text-teal-600 transition-colors">
                                            {product.price.toLocaleString()}<span className="text-lg ml-0.5">.-</span>
                                        </p>
                                    </div>
                                    <div className="w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all shadow-lg shadow-teal-50 group-hover:shadow-teal-100">
                                        <TbPlus size={28} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cart / Checkout Section */}
                <div className="w-full lg:w-[450px] flex flex-col gap-6 shrink-0">
                    <div className="bg-white rounded-[40px] border border-gray-100 shadow-2xl overflow-hidden flex flex-col flex-1">
                        <div className="p-8 bg-teal-600 text-white relative">
                            {/* Abstract background effect */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                            
                            <div className="relative z-10">
                                <div className="flex justify-between items-center mb-8">
                                    <h2 className="text-2xl font-black flex items-center gap-3 tracking-tight">
                                        <TbShoppingCart size={32} /> รายการสั่งซื้อ
                                    </h2>
                                    <span className="bg-teal-500/50 backdrop-blur-md px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest border border-teal-400/30">
                                        {cart.length} ITEMS
                                    </span>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 bg-teal-700/40 p-4 rounded-2xl border border-teal-400/20 backdrop-blur-sm">
                                        <FaUserCircle size={24} className="text-teal-200" />
                                        <div className="flex-1">
                                            <p className="text-[10px] font-black text-teal-300 uppercase tracking-[0.2em] leading-none mb-1">CUSTOMER INFO</p>
                                            <input 
                                                type="text" 
                                                value={customerName}
                                                onChange={(e) => setCustomerName(e.target.value)}
                                                className="bg-transparent border-none outline-none text-base font-black placeholder:text-teal-300 w-full"
                                                placeholder="ระบุชื่อลูกค้า / เบอร์โทร..."
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-6">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-50 italic py-20">
                                    <div className="w-24 h-24 bg-gray-50 rounded-[32px] flex items-center justify-center mb-6">
                                        <TbPackage size={48} />
                                    </div>
                                    <p className="text-xl font-black uppercase tracking-widest">Cart is Empty</p>
                                    <p className="text-sm font-bold mt-2">กรุณาเลือกสินค้าจากด้านซ้าย</p>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.id} className="flex gap-5 items-center p-5 rounded-[24px] hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all group">
                                        <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 font-black shrink-0 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                                            {item.qty}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-base font-black text-gray-800 truncate">{item.name}</p>
                                            <p className="text-[10px] font-black text-gray-400 mt-1 uppercase tracking-widest">{item.code} • @{item.price.toLocaleString()}</p>
                                        </div>
                                        <div className="text-right flex flex-col items-end gap-1">
                                            <p className="text-lg font-black text-gray-800">{item.total.toLocaleString()}</p>
                                            <button 
                                                onClick={() => removeFromCart(item.id)}
                                                className="w-8 h-8 rounded-lg text-rose-300 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                                            >
                                                <TbTrash size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-8 bg-white border-t border-gray-100 space-y-8">
                            {/* Summary Totals */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">ยอดรวมราคาสินค้า</span>
                                    <span className="text-lg font-black text-gray-700 tracking-tight">{subTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-end">
                                    <span className="text-xs font-black text-gray-400 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม (7%)</span>
                                    <span className="text-lg font-black text-gray-700 tracking-tight">{vat.toLocaleString()}</span>
                                </div>
                                <div className="h-px bg-gray-100 my-4" />
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-xs font-black text-teal-600 uppercase tracking-[0.2em] mb-1">TOTAL AMOUNT</p>
                                        <p className="text-4xl font-black text-gray-800 tracking-tighter leading-none">
                                            {grandTotal.toLocaleString()}<span className="text-xl ml-1 text-gray-300">฿</span>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="grid grid-cols-2 gap-3">
                                <button 
                                    onClick={() => setPaymentMethod('cash')}
                                    className={`flex flex-col items-center gap-2 py-4 rounded-2xl border font-black transition-all ${paymentMethod === 'cash' ? 'bg-teal-600 border-teal-600 text-white shadow-xl shadow-teal-100' : 'bg-white border-gray-100 text-gray-400 hover:border-teal-200 hover:text-teal-600'}`}
                                >
                                    <FaMoneyBillWave size={18} />
                                    <span className="text-[10px] uppercase tracking-widest">เงินสด</span>
                                </button>
                                <button 
                                    onClick={() => setPaymentMethod('transfer')}
                                    className={`flex flex-col items-center gap-2 py-4 rounded-2xl border font-black transition-all ${paymentMethod === 'transfer' ? 'bg-teal-600 border-teal-600 text-white shadow-xl shadow-teal-100' : 'bg-white border-gray-100 text-gray-400 hover:border-teal-200 hover:text-teal-600'}`}
                                >
                                    <TbScan size={18} />
                                    <span className="text-[10px] uppercase tracking-widest">โอนเงิน</span>
                                </button>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-4">
                                <button 
                                    onClick={handleCheckout}
                                    className="w-full py-6 bg-teal-600 text-white rounded-[24px] font-black text-2xl hover:bg-teal-700 shadow-2xl shadow-teal-100 transition-all active:scale-95 flex items-center justify-center gap-4 group"
                                >
                                    <TbShoppingCart size={32} className="group-hover:translate-x-1 transition-transform" /> 
                                    บันทึกการขาย
                                </button>
                                
                                <div className="flex justify-center gap-6">
                                    <button className="flex items-center gap-2 text-[10px] font-black text-gray-300 hover:text-gray-500 transition-all uppercase tracking-widest">
                                        <TbPrinter size={16} /> พิมพ์ใบพักบิล
                                    </button>
                                    <div className="w-px h-4 bg-gray-100" />
                                    <button className="flex items-center gap-2 text-[10px] font-black text-gray-300 hover:text-rose-500 transition-all uppercase tracking-widest" onClick={() => setCart([])}>
                                        <TbTrash size={16} /> ยกเลิกรายการ
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductSalesPage;

