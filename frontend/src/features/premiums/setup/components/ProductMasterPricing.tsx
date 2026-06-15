import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์การตั้งราคาสินค้าหลัก (Product Master Pricing)
 * ทำหน้าที่จัดการข้อมูลต้นทุนและโครงสร้างราคาขายแบบต่างๆ ของสินค้า
 */
import React from 'react';
import { TbCurrencyBaht } from 'react-icons/tb';
import { ProductMaster } from '../types';

interface ProductMasterPricingProps {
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

const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props}
        className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm ${props.className || ''}`}
    />
);

const ProductMasterPricing: React.FC<ProductMasterPricingProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 space-y-8">
            <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                    <TbCurrencyBaht size={24} />
                </div>
                <SectionTitle as="h3" className="text-lg font-black text-slate-800 uppercase tracking-tight">การตั้งค่าราคาขาย</SectionTitle>
            </div>
            
            <div className="grid grid-cols-2 gap-8">
                 <FormField label="ราคาซื้อปกติ">
                    <InputV4 type="number" value={form.buyPrice} onChange={(e) => setForm({...form, buyPrice: parseFloat(e.target.value)})} className="text-right font-black" />
                 </FormField>
                 <FormField label="ราคาซื้อเร่งด่วน">
                    <InputV4 type="number" value={form.urgentBuyPrice} onChange={(e) => setForm({...form, urgentBuyPrice: parseFloat(e.target.value)})} className="text-right font-black text-rose-600" />
                 </FormField>

                 <FormField label="ราคาขายระดับ 1">
                    <InputV4 type="number" value={form.sellPrice1} onChange={(e) => setForm({...form, sellPrice1: parseFloat(e.target.value)})} className="text-right font-black text-primary-600 bg-primary-50/30" />
                 </FormField>
                 <FormField label="ราคาขายระดับ 2">
                    <InputV4 type="number" value={form.sellPrice2} onChange={(e) => setForm({...form, sellPrice2: parseFloat(e.target.value)})} className="text-right font-black text-primary-600 bg-primary-50/30" />
                 </FormField>
                 <FormField label="ราคาขายระดับ 3">
                    <InputV4 type="number" value={form.sellPrice3} onChange={(e) => setForm({...form, sellPrice3: parseFloat(e.target.value)})} className="text-right font-black text-primary-600 bg-primary-50/30" />
                 </FormField>
                 <FormField label="ราคาขายระดับ 4">
                    <InputV4 type="number" value={form.sellPrice4} onChange={(e) => setForm({...form, sellPrice4: parseFloat(e.target.value)})} className="text-right font-black text-primary-600 bg-primary-50/30" />
                 </FormField>
            </div>
        </div>
    );
};

export default ProductMasterPricing;
