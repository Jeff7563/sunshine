/**
 * คอมโพเนนต์ข้อมูลการเงินสินค้าสาขา (Branch Product Financial)
 * ทำหน้าที่แสดงและจัดการข้อมูลต้นทุน ราคาขาย และข้อมูลที่เกี่ยวข้องกับการเงินของสินค้าในสาขา
 */
import React from 'react';
import { TbTruckDelivery, TbUser, TbBuildingWarehouse, TbMapPin } from 'react-icons/tb';
import { BranchProduct } from '../uiBranchData';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface BranchProductFinancialProps {
    form: BranchProduct;
    setForm: (val: BranchProduct) => void;
}

const FormField = ({ label, children, icon: Icon }: any) => (
    <div className="flex flex-col gap-2 group">
        <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest flex items-center gap-2 group-focus-within:text-primary-500 transition-colors">
            {Icon && <Icon size={12} />}
            {label}
        </label>
        {children}
    </div>
);

const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props}
        className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm ${props.className || ''}`}
    />
);

const BranchProductFinancial: React.FC<BranchProductFinancialProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             {/* Cost & Purchase */}
             <div className="lg:col-span-1 bg-slate-900 rounded-[40px] p-10 text-white space-y-8 shadow-2xl shadow-slate-200">
                <SectionTitle as="h3" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 mb-4 border-l-4 border-primary-500 pl-4">ต้นทุนและราคาซื้อ</SectionTitle>
                <FormField label="ต้นทุนเฉลี่ย">
                    <input value={form.avgCost} readOnly className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-normal text-xl text-primary-400 outline-none" />
                </FormField>
                <FormField label="ราคาซื้อปกติ">
                    <input value={form.buyPrice} onChange={(e:any) => setForm({...form, buyPrice: parseFloat(e.target.value)})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-normal text-xl outline-none focus:border-primary-500 transition-all" />
                </FormField>
                <FormField label="ราคาซื้อเร่งด่วน">
                    <input value={form.urgentBuyPrice} onChange={(e:any) => setForm({...form, urgentBuyPrice: parseFloat(e.target.value)})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-normal text-xl text-rose-400 outline-none focus:border-rose-500 transition-all" />
                </FormField>
             </div>

             {/* Sales Price */}
             <div className="lg:col-span-1 bg-white border border-slate-200 rounded-[40px] p-10 space-y-8 shadow-xl">
                <SectionTitle as="h3" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 mb-4 border-l-4 border-indigo-500 pl-4">การตั้งค่าราคาขาย (สาขา)</SectionTitle>
                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                    <FormField label="ราคาขาย 1">
                        <InputV4 type="number" value={form.sellPrice1} onChange={(e) => setForm({...form, sellPrice1: parseFloat(e.target.value)})} className="text-right font-semibold text-indigo-600 bg-indigo-50/20" />
                    </FormField>
                    <FormField label="ราคาขาย 2">
                        <InputV4 type="number" value={form.sellPrice2} onChange={(e) => setForm({...form, sellPrice2: parseFloat(e.target.value)})} className="text-right font-semibold text-indigo-600 bg-indigo-50/20" />
                    </FormField>
                    <FormField label="ราคาขาย 3">
                        <InputV4 type="number" value={form.sellPrice3} onChange={(e) => setForm({...form, sellPrice3: parseFloat(e.target.value)})} className="text-right font-semibold text-indigo-600 bg-indigo-50/20" />
                    </FormField>
                    <FormField label="ราคาขาย 4">
                        <InputV4 type="number" value={form.sellPrice4} onChange={(e) => setForm({...form, sellPrice4: parseFloat(e.target.value)})} className="text-right font-semibold text-indigo-600 bg-indigo-50/20" />
                    </FormField>
                </div>
             </div>

             {/* Min/Max & Supplier */}
             <div className="lg:col-span-1 bg-white border border-slate-200 rounded-[40px] p-10 space-y-8 shadow-xl">
                <SectionTitle as="h3" className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 mb-4 border-l-4 border-primary-500 pl-4">นโยบายสต็อก & คู่ค้า</SectionTitle>
                <div className="grid grid-cols-2 gap-6">
                    <FormField label="สต็อกต่ำสุด">
                        <InputV4 type="number" value={form.minStock} onChange={(e) => setForm({...form, minStock: parseFloat(e.target.value)})} className="text-right" />
                    </FormField>
                    <FormField label="สต็อกสูงสุด">
                        <InputV4 type="number" value={form.maxStock} onChange={(e) => setForm({...form, maxStock: parseFloat(e.target.value)})} className="text-right" />
                    </FormField>
                </div>
                <FormField label="รหัส Supplier" icon={TbTruckDelivery}>
                    <InputV4 value={form.supplier} onChange={(e) => setForm({...form, supplier: e.target.value})} />
                </FormField>
                <FormField label="ผู้ผลิต" icon={TbUser}>
                    <InputV4 value={form.manufacturer} onChange={(e) => setForm({...form, manufacturer: e.target.value})} />
                </FormField>
             </div>

             {/* Footer Notification */}
             <div className="lg:col-span-3 bg-rose-50 border border-rose-100 rounded-3xl p-8 flex items-center justify-center gap-4 text-center">
                <BodyText className="text-sm font-medium text-rose-700 italic">** การสร้างรหัสสินค้าในหน้านี้จะสร้างรหัสใหม่เฉพาะสาขาที่ระบุเท่านั้น **</BodyText>
            </div>

            {/* Quick Actions */}
            <div className="lg:col-span-3 flex flex-wrap gap-4 pt-6">
                 <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                    <TbBuildingWarehouse size={20} className="text-primary-500" /> ดูสต็อกคงเหลือ
                 </button>
                 <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                    <TbMapPin size={20} className="text-blue-500" /> ที่เก็บ
                 </button>
                 <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                    <TbTruckDelivery size={20} className="text-primary-500" /> Vendor
                 </button>
            </div>
        </div>
    );
};

export default BranchProductFinancial;