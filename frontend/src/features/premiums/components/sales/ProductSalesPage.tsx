/**
 * หน้า "ขายสินค้า / ของแถม" (Product & Premium Sales)
 * ทำหน้าที่บันทึกการขายสินค้าปกติและสินค้าของแถมหน้าร้าน
 * พร้อมระบบคำนวณราคาและตัดสต๊อกอัตโนมัติ
 */
import React, { useState, useMemo } from 'react';
import { TbSearch, TbShoppingCart, TbPlus, TbTrash, TbPrinter, TbLayoutGrid, TbListDetails } from 'react-icons/tb';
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

const ProductSalesPage: React.FC = () => {
    const [search, setSearch] = useState('');
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [customerName, setCustomerName] = useState('ลูกค้าทั่วไป');
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'credit'>('cash');

    // Mock data for products
    const products = [
        { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ', price: 950, stock: 15 },
        { code: 'GF-0002', name: 'เสื้อกันฝน', price: 180, stock: 42 },
        { code: 'SP-1201', name: 'ผ้าเบรกหน้า', price: 420, stock: 8 },
        { code: 'SP-2340', name: 'แบตเตอรี่ 5A', price: 1250, stock: 3 },
    ];

    const addToCart = (product: typeof products[0]) => {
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
        <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500">
            {/* Header */}
            <header className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="p-3.5 bg-teal-50 text-teal-600 rounded-xl">
                        <TbShoppingCart size={32} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-gray-800">ขายสินค้าและของแถม</h1>
                        <p className="text-base text-gray-500">ระบบบันทึกการขายปลีกหน้าร้านและตัดสต๊อกอัตโนมัติ</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-right">
                        <p className="text-sm font-black text-gray-400 uppercase tracking-widest">พนักงานขาย</p>
                        <p className="text-base font-black text-gray-700">SP137 - สมชาย สายลม</p>
                    </div>
                    <FaUserCircle size={48} className="text-gray-200" />
                </div>
            </header>

            <div className="flex flex-col lg:flex-row gap-6 flex-1 overflow-hidden">
                {/* Product Selection Section */}
                <div className="flex-1 flex flex-col gap-4 min-w-0">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex gap-4">
                        <div className="relative flex-1">
                            <TbSearch size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="text"
                                placeholder="ค้นหาสินค้าด้วยชื่อ หรือรหัส..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 focus:border-teal-500 outline-none transition-all text-base"
                            />
                        </div>
                        <button className="px-5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-100 transition-all">
                            <TbLayoutGrid size={24} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 overflow-y-auto pr-2 pb-6">
                        {products.map((product) => (
                            <div 
                                key={product.code}
                                onClick={() => addToCart(product)}
                                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:border-teal-500 hover:shadow-md transition-all cursor-pointer group active:scale-95"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs font-black">{product.code}</span>
                                    <span className={`text-xs font-black ${product.stock > 5 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                        คงเหลือ {product.stock}
                                    </span>
                                </div>
                                <h3 className="text-lg font-black text-gray-800 mb-6 h-12 line-clamp-2">{product.name}</h3>
                                <div className="flex justify-between items-center">
                                    <p className="text-2xl font-black text-teal-600">{product.price.toLocaleString()}.-</p>
                                    <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-all">
                                        <TbPlus size={20} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Cart / Checkout Section */}
                <div className="w-full lg:w-[400px] flex flex-col gap-6 shrink-0">
                    <div className="bg-white rounded-[32px] border border-gray-100 shadow-2xl overflow-hidden flex flex-col flex-1">
                        <div className="p-8 bg-teal-600 text-white">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-2xl font-black flex items-center gap-3">
                                    <TbShoppingCart size={28} /> ตะกร้าสินค้า
                                </h2>
                                <span className="bg-teal-500 px-4 py-1.5 rounded-full text-sm font-black">{cart.length} รายการ</span>
                            </div>
                            <div className="flex items-center gap-3 bg-teal-700/50 p-3 rounded-xl border border-teal-500/30">
                                <FaUserCircle size={24} className="text-teal-200" />
                                <input 
                                    type="text" 
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="bg-transparent border-none outline-none text-base font-black placeholder:text-teal-300 flex-1"
                                    placeholder="ชื่อลูกค้า..."
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-50 italic py-16">
                                    <FaBoxOpen size={64} className="mb-4" />
                                    <p className="text-lg font-bold">ยังไม่มีสินค้าในตะกร้า</p>
                                </div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.id} className="flex gap-4 items-center p-4 rounded-2xl hover:bg-gray-50 transition-all group">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-base font-black text-gray-800 truncate">{item.name}</p>
                                            <p className="text-sm font-bold text-gray-400 mt-0.5">{item.qty} x {item.price.toLocaleString()}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-black text-gray-800">{item.total.toLocaleString()}</p>
                                        </div>
                                        <button 
                                            onClick={() => removeFromCart(item.id)}
                                            className="w-10 h-10 rounded-xl text-rose-300 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <TbTrash size={20} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-8 bg-gray-50 border-t border-gray-100 space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-base">
                                    <span className="text-gray-500 font-bold">รวมเงิน (Subtotal)</span>
                                    <span className="text-gray-800 font-black">{subTotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-base">
                                    <span className="text-gray-500 font-bold">ภาษี (VAT 7%)</span>
                                    <span className="text-gray-800 font-black">{vat.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between pt-5 border-t border-gray-200 mt-4">
                                    <span className="text-xl font-black text-gray-800 uppercase tracking-tight">รวมทั้งสิ้น</span>
                                    <span className="text-3xl font-black text-teal-600">{grandTotal.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 py-2">
                                <button 
                                    onClick={() => setPaymentMethod('cash')}
                                    className={`flex-1 py-3.5 rounded-xl border font-black text-sm tracking-wide transition-all ${paymentMethod === 'cash' ? 'bg-teal-600 border-teal-600 text-white shadow-xl shadow-teal-100' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                    เงินสด
                                </button>
                                <button 
                                    onClick={() => setPaymentMethod('transfer')}
                                    className={`flex-1 py-3.5 rounded-xl border font-black text-sm tracking-wide transition-all ${paymentMethod === 'transfer' ? 'bg-teal-600 border-teal-600 text-white shadow-xl shadow-teal-100' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                                >
                                    โอนเงิน
                                </button>
                            </div>

                            <button 
                                onClick={handleCheckout}
                                className="w-full py-5 bg-teal-600 text-white rounded-2xl font-black text-xl hover:bg-teal-700 shadow-2xl shadow-teal-100 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                <FaMoneyBillWave size={24} /> ชำระเงิน
                            </button>
                            
                            <button className="w-full flex items-center justify-center gap-2 text-sm font-black text-gray-400 hover:text-gray-600 transition-all">
                                <TbPrinter size={18} /> พิมพ์ใบพักบิล
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductSalesPage;
