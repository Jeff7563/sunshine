import React, { useEffect, useState } from 'react';
import { TbX, TbInfoCircle, TbTags, TbCheck, TbBox } from 'react-icons/tb';
import { Product } from '../types';
import { SectionTitle, BodyText, FormRow, InputNew } from '@/features/premiums/components';
import { MOCK_WAREHOUSES } from '@/mocks/organization';

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    editingProduct: Product | null;
    onSave: (product: Product) => void;
}

const ProductModal: React.FC<ProductModalProps> = ({
    isOpen,
    onClose,
    editingProduct,
    onSave
}) => {
    if (!isOpen) return null;
    const [name, setName] = useState('');
    const [sku, setSku] = useState('');
    const [category, setCategory] = useState('ของแถม');
    const [description, setDescription] = useState('');
    const [color, setColor] = useState('');
    const [size, setSize] = useState('');
    const [stock, setStock] = useState<number>(0);
    const [retailPrice, setRetailPrice] = useState<number>(0);
    const [salesPrice, setSalesPrice] = useState<number>(0);
    const [warehouseId, setWarehouseId] = useState<number | undefined>(undefined);

    useEffect(() => {
        setName(editingProduct?.name ?? '');
        setSku(editingProduct?.sku ?? '');
        setCategory(editingProduct?.category ?? 'ของแถม');
        setDescription(editingProduct?.description ?? '');
        setColor(editingProduct?.color ?? '');
        setSize(editingProduct?.size ?? '');
        setStock(editingProduct?.stock ?? 0);
        setRetailPrice(editingProduct?.retailPrice ?? 0);
        setSalesPrice(editingProduct?.salesPrice ?? 0);
        setWarehouseId(editingProduct?.warehouse_id ?? (MOCK_WAREHOUSES[0]?.id ?? undefined));
    }, [editingProduct, isOpen]);

    const handleSave = () => {
        const selectedWarehouse = MOCK_WAREHOUSES.find(w => w.id === warehouseId);
        const product: Product = {
            id: editingProduct?.id ?? 0,
            name,
            sku,
            category,
            description,
            stock,
            retailPrice,
            salesPrice,
            vatRate: editingProduct?.vatRate ?? 7,
            color,
            size,
            orderStatus: editingProduct?.orderStatus ?? 'none',
            warehouse_id: warehouseId,
            warehouse_name: selectedWarehouse?.warehouse_name ?? undefined,
        };

        onSave(product);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                <div className="px-10 py-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-primary-100">
                            <TbBox size={24} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-bold text-slate-800 tracking-tight">{editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}</h3>
                            <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5 italic">Product Specification & Pricing Profile</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl text-slate-400 hover:text-rose-500 transition-all shadow-sm border border-transparent hover:border-rose-100">
                        <TbX size={24} />
                    </button>
                </div>
                
                <div className="p-10 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* General Info */}
                        <div className="space-y-8">
                            <div className="flex items-center gap-3 text-primary-600 border-b border-primary-100 pb-2">
                                <TbInfoCircle size={20} />
                                <h4 className="text-sm font-black uppercase tracking-widest">ข้อมูลทั่วไป</h4>
                            </div>

                            <div className="space-y-6">
                                <FormRow label="ชื่อสินค้า" required>
                                    <InputNew 
                                        value={name} 
                                        onChange={(e) => setName(e.target.value)} 
                                        placeholder="ระบุชื่อสินค้า..."
                                    />
                                </FormRow>

                                <FormRow label="SKU" required>
                                    <InputNew 
                                        value={sku} 
                                        onChange={(e) => setSku(e.target.value)} 
                                        placeholder="HEL-XXXX" 
                                    />
                                </FormRow>

                                <FormRow label="หมวดหมู่">
                                    <select 
                                        value={category} 
                                        onChange={(e) => setCategory(e.target.value)} 
                                        className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                                    >
                                        <option>ของแถม</option>
                                        <option>อะไหล่</option>
                                    </select>
                                </FormRow>

                                <FormRow label="สี / ขนาด">
                                    <div className="flex gap-3 w-full">
                                        <InputNew 
                                            value={color} 
                                            onChange={(e) => setColor(e.target.value)} 
                                            placeholder="สี" 
                                            className="flex-1"
                                        />
                                        <InputNew 
                                            value={size} 
                                            onChange={(e) => setSize(e.target.value)} 
                                            placeholder="ไซส์" 
                                            className="w-24"
                                        />
                                    </div>
                                </FormRow>

                                <FormRow label="จัดเก็บที่คลัง">
                                    <select 
                                        value={warehouseId} 
                                        onChange={(e) => setWarehouseId(Number(e.target.value))} 
                                        className="w-full h-11 px-4 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all appearance-none cursor-pointer"
                                    >
                                        {MOCK_WAREHOUSES.map(w => (
                                            <option key={w.id} value={w.id}>{w.warehouse_name}</option>
                                        ))}
                                    </select>
                                </FormRow>

                                <div className="md:col-span-2">
                                    <FormRow label="รายละเอียด">
                                        <textarea 
                                            value={description} 
                                            onChange={(e) => setDescription(e.target.value)} 
                                            className="w-full h-24 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:bg-white focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all resize-none shadow-inner" 
                                            placeholder="ระบุรายละเอียดเพิ่มเติม..."
                                        />
                                    </FormRow>
                                </div>
                            </div>
                        </div>

                        {/* Pricing & Stock */}
                        <div className="space-y-8">
                            <div className="flex items-center gap-3 text-primary-600 border-b border-primary-100 pb-2">
                                <TbTags size={20} />
                                <h4 className="text-sm font-black uppercase tracking-widest">สต็อกและราคา</h4>
                            </div>

                            <div className="space-y-6">
                                <FormRow label="จำนวนคงคลัง" required>
                                    <InputNew 
                                        type="number"
                                        value={stock} 
                                        onChange={(e) => setStock(Number(e.target.value || 0))} 
                                        className="text-right text-primary-600 font-black text-lg bg-primary-50/30"
                                    />
                                </FormRow>

                                <FormRow label="ราคาปลีก (Retail)">
                                    <InputNew 
                                        type="number"
                                        value={retailPrice} 
                                        onChange={(e) => setRetailPrice(Number(e.target.value || 0))} 
                                        className="text-right"
                                    />
                                </FormRow>

                                <FormRow label="ราคาขาย (Sales)">
                                    <InputNew 
                                        type="number"
                                        value={salesPrice} 
                                        onChange={(e) => setSalesPrice(Number(e.target.value || 0))} 
                                        className="text-right text-emerald-600"
                                    />
                                </FormRow>

                                <FormRow label="อัตราภาษี (VAT)">
                                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-2.5 shadow-inner w-full">
                                        <span className="text-base font-bold text-slate-700">7%</span>
                                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] bg-white border border-slate-100 px-2.5 py-1 rounded shadow-sm">Fixed Rate</span>
                                    </div>
                                </FormRow>

                                {/* Preview Card */}
                                <div className="mt-8 p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800 relative overflow-hidden group shadow-2xl">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/10 rounded-full blur-[60px] group-hover:bg-primary-500/20 transition-all duration-700" />
                                    <BodyText className="text-[10px] font-black text-slate-500 uppercase mb-6 tracking-[0.2em] text-center">Summary Price Preview</BodyText>
                                    <div className="space-y-4 relative z-10">
                                        <div className="flex justify-between items-center text-sm font-bold text-slate-400">
                                            <span className="uppercase tracking-widest">ราคาหน้าป้าย (Retail)</span>
                                            <span className="text-white">฿{Number(retailPrice).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm font-bold text-slate-500 border-b border-white/5 pb-5">
                                            <span className="uppercase tracking-widest text-rose-500/80">ส่วนลดโปรโมชัน</span>
                                            <span className="text-rose-400">- ฿{Math.max(0, Number(retailPrice) - Number(salesPrice)).toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-2">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-1">ราคาสุทธิ</span>
                                                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">(Net Price)</span>
                                            </div>
                                            <span className="text-5xl font-black text-primary-500 tracking-tighter">฿{Number(salesPrice).toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-10 py-8 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-4">
                    <button onClick={onClose} className="px-8 py-3.5 bg-white border border-slate-200 text-slate-400 rounded-2xl text-xs font-black uppercase tracking-widest hover:text-slate-600 transition-all shadow-sm active:scale-95">ยกเลิก</button>
                    <button onClick={handleSave} className="px-12 py-4 bg-primary-600 text-white rounded-3xl text-sm font-black uppercase tracking-widest hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 flex items-center gap-3">
                        <TbCheck size={20} /> บันทึกข้อมูลสินค้า
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;
