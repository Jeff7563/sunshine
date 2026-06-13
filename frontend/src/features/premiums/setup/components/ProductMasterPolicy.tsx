import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์นโยบายสินค้าหลัก (Product Master Policy)
 * ทำหน้าที่จัดการตั้งค่านโยบายและเงื่อนไขของสินค้า เช่น การให้ส่วนลดและสถานะสินค้า
 */
import React from 'react';
import { TbBuildingWarehouse, TbCheck } from 'react-icons/tb';
import { ProductMaster } from '../types';

interface ProductMasterPolicyProps {
    form: ProductMaster;
    setForm: (val: ProductMaster) => void;
}

const FormField = ({ label, children, icon: Icon, required }: any) => (
    <div className="flex flex-col gap-2 group">
        <label className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-2">
            {Icon && <Icon size={14} className="text-slate-300 group-focus-within:text-primary-500 transition-colors" />}
            {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {children}
    </div>
);

const ProductMasterPolicy: React.FC<ProductMasterPolicyProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="bg-slate-900 border border-slate-800 shadow-2xl shadow-slate-200 rounded-[40px] p-10 text-white space-y-10">
             <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">
                    <TbBuildingWarehouse size={24} />
                </div>
                <SectionTitle as="h3" className="text-lg font-black uppercase tracking-tight">นโยบายสต็อก & ผู้ผลิต</SectionTitle>
            </div>

            <div className="grid grid-cols-2 gap-8">
                 <FormField label="สต็อกต่ำสุด">
                    <input 
                        type="number" 
                        value={form.minStock} 
                        onChange={(e) => setForm({...form, minStock: parseFloat(e.target.value)})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-normal text-white text-right outline-none focus:border-primary-500 transition-all" 
                    />
                 </FormField>
                 <FormField label="สต็อกสูงสุด">
                    <input 
                        type="number" 
                        value={form.maxStock} 
                        onChange={(e) => setForm({...form, maxStock: parseFloat(e.target.value)})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-normal text-white text-right outline-none focus:border-primary-500 transition-all" 
                    />
                 </FormField>
                 <FormField label="รหัส Supplier">
                    <input 
                        type="text" 
                        value={form.supplier} 
                        onChange={(e) => setForm({...form, supplier: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-normal text-white outline-none focus:border-primary-500 transition-all" 
                    />
                 </FormField>
                 <FormField label="ผู้ผลิต">
                    <input 
                        type="text" 
                        value={form.manufacturer} 
                        onChange={(e) => setForm({...form, manufacturer: e.target.value})}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-normal text-white outline-none focus:border-primary-500 transition-all" 
                    />
                 </FormField>
            </div>

            {/* Checkboxes Policy */}
            <div className="space-y-4 pt-4 border-t border-white/5">
                 {[
                    { id: 'isConsumable', label: 'วัสดุสิ้นเปลือง / ค่าใช้จ่าย', checked: form.isConsumable },
                    { id: 'isNetPrice', label: 'เป็นราคาสุทธิ ลดไม่ได้', checked: form.isNetPrice },
                    { id: 'isDiscontinued', label: 'โรงงานเลิกผลิตแล้ว ห้ามสั่ง', checked: form.isDiscontinued },
                 ].map((p:any) => (
                    <button 
                        key={p.id}
                        onClick={() => setForm({...form, [p.id]: !p.checked})}
                        className="flex items-center gap-4 group w-full text-left"
                    >
                        <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${p.checked ? 'bg-primary-500 border-primary-500' : 'border-white/20 group-hover:border-white/40'}`}>
                            {p.checked && <TbCheck size={14} className="text-white" />}
                        </div>
                        <span className={`text-sm font-bold ${p.checked ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>{p.label}</span>
                    </button>
                 ))}
            </div>
        </div>
    );
};

export default ProductMasterPolicy;
