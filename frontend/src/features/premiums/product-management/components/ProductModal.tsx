import React from 'react';
import { TbX, TbInfoCircle, TbTags, TbCheck } from 'react-icons/tb';
import { Product } from '../types';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingProduct: Product | null;
    onSave: () => void;
}

const FormInput = ({ label, placeholder, type = "text", defaultValue }: any) => (
    <div className="space-y-2">
        <label className="text-sm font-medium text-gray-500 ml-1">{label}</label>
        <input 
            type={type} 
            placeholder={placeholder}
            defaultValue={defaultValue}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-normal text-gray-700 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all placeholder:text-gray-300"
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
                        <SectionTitle as="h3" className="text-2xl font-bold text-gray-800">{editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}</SectionTitle>
                        <BodyText className="text-sm font-medium text-gray-400">ระบุรายละเอียดข้อมูลสินค้าและโปรโมชัน</BodyText>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl text-gray-400 hover:text-rose-500 transition-all shadow-sm border border-transparent hover:border-rose-100">
                        <TbX size={24} />
                    </button>
                </div>
                
                <div className="p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* General Info */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 text-primary-600 border-b border-primary-100 pb-2">
                            <TbInfoCircle size={20} />
                            <SectionTitle as="h4" className="text-base font-bold">ข้อมูลทั่วไป</SectionTitle>
                        </div>
                        <FormInput label="ชื่อสินค้า" placeholder="เช่น หมวกกันน็อก..." defaultValue={editingProduct?.name} />
                        <div className="grid grid-cols-2 gap-4">
                            <FormInput label="SKU" placeholder="HEL-XXXX" defaultValue={editingProduct?.sku} />
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500 ml-1">หมวดหมู่</label>
                                <select className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-normal focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none">
                                    <option>ของแถม</option>
                                    <option>อะไหล่</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-500 ml-1">รายละเอียดสินค้า</label>
                            <textarea className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl text-sm font-normal h-32 focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none" defaultValue={editingProduct?.description} />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                            <FormInput label="สี" placeholder="Black" defaultValue={editingProduct?.color} />
                            <FormInput label="ขนาด" placeholder="XL" defaultValue={editingProduct?.size} />
                            <FormInput label="จำนวนในสต๊อก" type="number" defaultValue={editingProduct?.stock} />
                        </div>
                    </div>

                    {/* Pricing & Tax */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 text-blue-600 border-b border-blue-100 pb-2">
                            <TbTags size={20} />
                            <SectionTitle as="h4" className="text-base font-bold">ราคาและภาษี</SectionTitle>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <FormInput label="ราคาปลีก (Retail Price)" type="number" defaultValue={editingProduct?.retailPrice} />
                            <FormInput label="ราคาขาย (Sales Price)" type="number" defaultValue={editingProduct?.salesPrice} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-500 ml-1">อัตราภาษี (VAT)</label>
                                <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3">
                                    <span className="text-sm font-bold text-gray-700">7%</span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white border border-gray-100 px-2 py-0.5 rounded shadow-sm">Fixed Rate</span>
                                </div>
                            </div>
                            <div className="space-y-2 flex flex-col justify-end">
                                <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1 mb-1 italic">
                                    * ภาษีถูกคำนวณรวมในราคาขายแล้ว
                                </BodyText>
                            </div>
                        </div>
                        
                        <div className="mt-12 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-500/5 rounded-full blur-2xl group-hover:bg-primary-500/10 transition-colors" />
                            <BodyText className="text-[10px] font-medium text-slate-400 uppercase mb-4 tracking-[0.2em] text-center">Summary Price Preview</BodyText>
                            <div className="space-y-3 relative z-10">
                                <div className="flex justify-between items-center text-sm font-bold text-slate-500">
                                    <span>ราคาหน้าป้าย (Retail)</span>
                                    <span>฿{editingProduct?.retailPrice?.toLocaleString() || '0'}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm font-bold text-slate-500 border-b border-slate-200 pb-3">
                                    <span>ส่วนลดจากราคาปลีก</span>
                                    <span className="text-rose-500">- ฿{((editingProduct?.retailPrice || 0) - (editingProduct?.salesPrice || 0)).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-base font-bold text-slate-700">ราคาสุทธิ (Net Price)</span>
                                    <span className="text-3xl font-black text-primary-600">฿{editingProduct?.salesPrice?.toLocaleString() || '0'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-10 py-8 bg-gray-50/80 border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-8 py-3.5 bg-white border border-gray-200 text-gray-500 rounded-2xl text-sm font-bold hover:bg-gray-100 transition-all">ยกเลิก</button>
                    <button onClick={onSave} className="px-10 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 active:scale-95 flex items-center gap-2">
                        <TbCheck size={20} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;