import React from 'react';
import { TbX, TbInfoCircle, TbTags, TbCheck } from 'react-icons/tb';
<<<<<<< HEAD:frontend/src/features/premiums/gift-spare/product-management/components/ProductModal.tsx
import { Product } from '../types';
=======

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
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/product-management/components/ProductModal.tsx

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingProduct: Product | null;
    onSave: () => void;
}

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

const ProductModal: React.FC<ProductModalProps> = ({
    isOpen,
    onClose,
    editingProduct,
    onSave
}) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                <div className="px-10 py-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800">{editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}</h3>
                        <p className="text-sm font-semibold text-gray-400">ระบุรายละเอียดข้อมูลสินค้าและโปรโมชัน</p>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl text-gray-400 hover:text-rose-500 transition-all shadow-sm border border-transparent hover:border-rose-100">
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
                    <button onClick={onClose} className="px-8 py-3.5 bg-white border border-gray-200 text-gray-500 rounded-2xl text-sm font-bold hover:bg-gray-100 transition-all">ยกเลิก</button>
                    <button onClick={onSave} className="px-10 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 active:scale-95 flex items-center gap-2">
                        <TbCheck size={20} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;
