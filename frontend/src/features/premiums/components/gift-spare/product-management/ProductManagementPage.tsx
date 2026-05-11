/**
 * หน้า "จัดการข้อมูลสินค้า" (Product Management Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าพรีเมียมและอะไหล่แบบครบวงจรในระบบสต็อก
 * คุณสมบัติหลัก:
 * 1. ระบบจัดการข้อมูลหลักสินค้า (Product Master Data) เช่น SKU, หมวดหมู่ และรายละเอียดทางเทคนิค
 * 2. จัดการข้อมูลด้านราคาและโปรโมชันเบื้องต้น (Price & Basic Promotion Management)
 * 3. ระบบกรองและค้นหาสินค้าขั้นสูง (Advanced Filtering) ตามคุณสมบัติและช่วงราคา
 * 4. ระบบจัดการแท็บข้อมูล (Tab-based Setup) แยกข้อมูลพื้นฐาน ข้อมูลสต็อก และข้อมูลราคา
 * 5. ฟังก์ชันแสดงสถานะสินค้า (Active/Inactive) และการจัดการสิทธิ์การเข้าถึงข้อมูลสำคัญ
 */
import { useState, useMemo } from 'react';
import { 
    TbBox, TbPlus, TbSearch, TbFilter, 
    TbEdit, TbTrash, TbTags, TbTicket, 
    TbBolt, TbPackage, TbUserCheck, TbArrowLeft,
    TbCheck, TbX, TbInfoCircle
} from 'react-icons/tb';
import Swal from 'sweetalert2';

interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    description: string;
    stock: number;
    retailPrice: number;
    specialPrice: number;
    couponDiscount: number;
    isFlashSale: boolean;
    bundlePromotion: string;
    color: string;
    size: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'none';
}

const ProductManagementPage = ({ onBack }: { onBack?: () => void }) => {
    // --- State Management ---
    const [role, setRole] = useState<'Admin' | 'Staff'>('Admin');
    const [products, setProducts] = useState<Product[]>([
        { id: 1, name: 'หมวกกันน็อกเต็มใบ (Premium)', sku: 'HEL-99-BL', category: 'ของแถม', description: 'วัสดุแข็งแรงพิเศษ มาตรฐาน DOT', stock: 120, retailPrice: 1200, specialPrice: 950, couponDiscount: 50, isFlashSale: true, bundlePromotion: 'ซื้อคู่ถุงมือลด 10%', color: 'Black', size: 'XL', orderStatus: 'processing' },
        { id: 2, name: 'น้ำมันเครื่องกึ่งสังเคราะห์ 0.8L', sku: 'OIL-4T-08', category: 'อะไหล่', description: 'สำหรับรถเกียร์อัตโนมัติ', stock: 500, retailPrice: 220, specialPrice: 180, couponDiscount: 0, isFlashSale: false, bundlePromotion: '-', color: 'None', size: '0.8L', orderStatus: 'none' },
    ]);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // --- Filter Logic ---
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const term = search.toLowerCase();
            const matchSearch = p.name.toLowerCase().includes(term) || 
                                p.sku.toLowerCase().includes(term) ||
                                p.color.toLowerCase().includes(term) ||
                                p.size.toLowerCase().includes(term);
            const matchCategory = filterCategory === 'All' || p.category === filterCategory;
            
            // Search by price (if input is a number)
            const priceSearch = !isNaN(Number(search)) && search !== '' ? 
                                p.retailPrice <= Number(search) || p.specialPrice <= Number(search) : true;

            return matchSearch && matchCategory && priceSearch;
        });
    }, [products, search, filterCategory]);

    // --- Actions ---
    const handleDelete = (id: number) => {
        if (role !== 'Admin') {
            void Swal.fire('ไม่มีสิทธิ์', 'เฉพาะ Admin เท่านั้นที่สามารถลบสินค้าได้', 'error');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'ข้อมูลสินค้าจะหายไปจากระบบทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบรายการ'
        }).then(res => {
            if (res.isConfirmed) {
                setProducts(prev => prev.filter(p => p.id !== id));
                void Swal.fire('สำเร็จ', 'ลบข้อมูลเรียบร้อย', 'success');
            }
        });
    };

    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header with Role Selector */}
            <div className="flex flex-col md:flex-row md:items-center justify-between bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm gap-4">
                <div className="flex items-center gap-4">
                    {onBack && (
                        <button onClick={onBack} className="p-3 hover:bg-gray-50 rounded-2xl text-gray-400 hover:text-orange-600 transition-all">
                            <TbArrowLeft size={24} />
                        </button>
                    )}
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                            <TbPackage className="text-orange-600" /> จัดการข้อมูลสินค้า
                        </h2>
                        <p className="text-sm font-semibold text-gray-400">Product & Promotion Management Suite</p>
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                    <button 
                        onClick={() => setRole('Admin')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Admin' ? 'bg-orange-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                    >
                        <TbUserCheck size={18} /> Admin Mode
                    </button>
                    <button 
                        onClick={() => setRole('Staff')}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Staff' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                    >
                        <TbUserCheck size={18} /> Staff Mode
                    </button>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
                <div className="xl:col-span-2 relative group">
                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={20} />
                    <input 
                        type="text" 
                        placeholder="ค้นหาตามชื่อสินค้า, SKU, หมวดหมู่..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white border border-gray-100 rounded-[24px] text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all"
                    />
                </div>
                <div className="relative">
                    <select 
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full px-6 py-4 bg-white border border-gray-100 rounded-[24px] text-sm font-semibold text-gray-700 shadow-sm focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none appearance-none cursor-pointer"
                    >
                        <option value="All">ทุกหมวดหมู่</option>
                        <option value="ของแถม">ของแถม</option>
                        <option value="อะไหล่">อะไหล่</option>
                    </select>
                    <TbFilter className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
                </div>
                <button 
                    onClick={() => {
                        setEditingProduct(null);
                        setIsModalOpen(true);
                    }}
                    className="flex items-center justify-center gap-2 bg-[#0f172a] text-white px-6 py-4 rounded-[24px] text-sm font-bold hover:bg-[#1e293b] transition-all active:scale-95 shadow-xl shadow-slate-200"
                >
                    <TbPlus size={20} /> เพิ่มสินค้าใหม่
                </button>
            </div>

            {/* Product Table */}
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50/50 border-b border-gray-50">
                            <tr>
                                <th className="px-8 py-6 text-sm font-bold text-gray-500">ข้อมูลสินค้า</th>
                                <th className="px-6 py-6 text-sm font-bold text-gray-500">ราคา & สต๊อก</th>
                                <th className="px-6 py-6 text-sm font-bold text-gray-500">โปรโมชัน</th>
                                <th className="px-6 py-6 text-sm font-bold text-gray-500 text-center">สถานะออเดอร์</th>
                                <th className="px-8 py-6 text-sm font-bold text-gray-500 text-right">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filteredProducts.map((p) => (
                                <tr key={p.id} className="hover:bg-gray-50/50 transition-all group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
                                                <TbBox size={24} />
                                            </div>
                                            <div>
                                                <p className="text-base font-bold text-gray-800">{p.name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{p.sku}</span>
                                                    <span className="w-1 h-1 rounded-full bg-gray-300" />
                                                    <span className="text-xs font-bold text-orange-500">{p.category}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="space-y-1">
                                            <p className="text-sm font-bold text-gray-800">฿{p.specialPrice.toLocaleString()} <span className="text-xs text-gray-400 line-through ml-1">฿{p.retailPrice.toLocaleString()}</span></p>
                                            <p className={`text-xs font-bold ${p.stock < 50 ? 'text-rose-500' : 'text-emerald-500'}`}>คงเหลือ: {p.stock} ชิ้น</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="flex flex-wrap gap-2">
                                            {p.isFlashSale && <span className="flex items-center gap-1 px-2 py-1 bg-rose-50 text-rose-600 rounded-lg text-[10px] font-bold border border-rose-100"><TbBolt size={12} /> FLASH SALE</span>}
                                            {p.couponDiscount > 0 && <span className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold border border-amber-100"><TbTicket size={12} /> คูปอง ฿{p.couponDiscount}</span>}
                                            {p.bundlePromotion !== '-' && <span className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100"><TbTags size={12} /> {p.bundlePromotion}</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 text-center">
                                        {p.orderStatus !== 'none' ? (
                                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${
                                                p.orderStatus === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                                                p.orderStatus === 'processing' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            }`}>
                                                {p.orderStatus === 'pending' ? 'รอดำเนินการ' : 
                                                 p.orderStatus === 'processing' ? 'กำลังจัดเตรียม' : 'ส่งแล้ว'}
                                            </span>
                                        ) : (
                                            <span className="text-xs font-bold text-gray-300">ไม่มีออเดอร์</span>
                                        )}
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => {
                                                    setEditingProduct(p);
                                                    setIsModalOpen(true);
                                                }}
                                                className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                            >
                                                <TbEdit size={18} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(p.id)}
                                                className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                            >
                                                <TbTrash size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add/Edit Product Modal (Mockup) */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                        <div className="px-10 py-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-800">{editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}</h3>
                                <p className="text-sm font-semibold text-gray-400">ระบุรายละเอียดข้อมูลสินค้าและโปรโมชัน</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-3 hover:bg-white rounded-2xl text-gray-400 hover:text-rose-500 transition-all shadow-sm border border-transparent hover:border-rose-100">
                                <TbX size={24} />
                            </button>
                        </div>
                        
                        <div className="p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* General Info */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 text-orange-600 border-b border-orange-100 pb-2">
                                    <TbInfoCircle size={20} />
                                    <h4 className="text-base font-bold">ข้อมูลทั่วไป</h4>
                                </div>
                                <FormInput label="ชื่อสินค้า" placeholder="เช่น หมวกกันน็อก..." defaultValue={editingProduct?.name} />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="SKU" placeholder="HEL-XXXX" defaultValue={editingProduct?.sku} />
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 ml-1">หมวดหมู่</label>
                                        <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none">
                                            <option>ของแถม</option>
                                            <option>อะไหล่</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-500 ml-1">รายละเอียดสินค้า</label>
                                    <textarea className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold h-32 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none" defaultValue={editingProduct?.description} />
                                </div>
                                <div className="grid grid-cols-3 gap-4">
                                    <FormInput label="สี" placeholder="Black" defaultValue={editingProduct?.color} />
                                    <FormInput label="ขนาด" placeholder="XL" defaultValue={editingProduct?.size} />
                                    <FormInput label="จำนวนในสต๊อก" type="number" defaultValue={editingProduct?.stock} />
                                </div>
                            </div>

                            {/* Pricing & Promo */}
                            <div className="space-y-6">
                                <div className="flex items-center gap-3 text-blue-600 border-b border-blue-100 pb-2">
                                    <TbTags size={20} />
                                    <h4 className="text-base font-bold">ราคาและโปรโมชัน</h4>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="ราคาปลีก" type="number" defaultValue={editingProduct?.retailPrice} />
                                    <FormInput label="ราคาพิเศษ" type="number" defaultValue={editingProduct?.specialPrice} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <FormInput label="ส่วนลดคูปอง (฿)" type="number" defaultValue={editingProduct?.couponDiscount} />
                                    <div className="space-y-2 flex flex-col justify-end">
                                        <label className="flex items-center gap-3 cursor-pointer group p-3 bg-rose-50 border border-rose-100 rounded-2xl">
                                            <input type="checkbox" defaultChecked={editingProduct?.isFlashSale} className="w-5 h-5 text-rose-600 rounded border-rose-200 focus:ring-rose-500/20" />
                                            <span className="text-sm font-bold text-rose-600">Flash Sale Active</span>
                                        </label>
                                    </div>
                                </div>
                                <FormInput label="Bundle Promotion" placeholder="เช่น ซื้อคู่ลด 10%..." defaultValue={editingProduct?.bundlePromotion} />
                                
                                <div className="mt-12 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-4 tracking-widest text-center">Summary Preview</p>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-slate-500">ราคาสุทธิหลังหักคูปอง</span>
                                        <span className="text-2xl font-black text-orange-600">฿850</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-10 py-8 bg-gray-50/80 border-t border-gray-100 flex justify-end gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="px-8 py-3.5 bg-white border border-gray-200 text-gray-500 rounded-2xl text-sm font-bold hover:bg-gray-100 transition-all">ยกเลิก</button>
                            <button onClick={() => {
                                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลสินค้าเรียบร้อย', 'success');
                                setIsModalOpen(false);
                            }} className="px-10 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 active:scale-95 flex items-center gap-2">
                                <TbCheck size={20} /> บันทึกข้อมูล
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const FormInput = ({ label, placeholder, type = "text", defaultValue }: any) => (
    <div className="space-y-2">
        <label className="text-sm font-bold text-gray-500 ml-1">{label}</label>
        <input 
            type={type} 
            placeholder={placeholder}
            defaultValue={defaultValue}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-semibold text-gray-700 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-gray-300"
        />
    </div>
);

export default ProductManagementPage;
