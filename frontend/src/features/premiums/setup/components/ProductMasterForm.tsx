/**
 * คอมโพเนนต์ฟอร์มข้อมูลสินค้าหลัก (Product Master Form)
 * ทำหน้าที่รับข้อมูลรายละเอียดพื้นฐานของสินค้า เช่น รหัสสินค้า ชื่อ และกลุ่มสินค้า
 */
import React from 'react';
import { TbTag, TbLayoutGrid, TbBuildingWarehouse, TbNotes, TbArchive, TbHistory, TbBox } from 'react-icons/tb';
import { ProductMaster } from '../types';
import LookupInput from '../../../../components/LookupInput';

const groupLookupData: Array<{ id?: number | string; group_code?: string; group_name?: string }> = [];
const brandLookupData: Array<{ id?: number | string; brand_id?: number | string; brand_name?: string }> = [];

interface ProductMasterFormProps {
    form: ProductMaster;
    setForm: (val: ProductMaster) => void;
}

const FormField = ({ label, children, icon: Icon, required }: any) => (
    <div className="flex flex-col gap-2 group">
        <label className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-2">
            {Icon && <Icon size={14} className="text-slate-300 group-focus-within:text-orange-500 transition-colors" />}
            {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {children}
    </div>
);

const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props}
        className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.className || ''}`}
    />
);

const ProductMasterForm: React.FC<ProductMasterFormProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-12 text-slate-50 opacity-5 pointer-events-none">
                <TbBox size={200} />
            </div>

            <div className="flex flex-col md:flex-row gap-12 items-start relative z-10">
                {/* ID & Group/Brand */}
                <div className="w-full md:w-1/3 space-y-8">
                     <div className="p-8 bg-orange-600 rounded-[32px] text-white shadow-xl shadow-orange-200 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                            <TbTag size={80} />
                        </div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-orange-100 opacity-80">รหัสสินค้า</label>
                        <input 
                            className="bg-transparent border-none text-3xl font-black focus:outline-none w-full placeholder:text-orange-300"
                            value={form.id}
                            onChange={(e) => setForm({...form, id: e.target.value})}
                            placeholder="ITEM-00000"
                        />
                     </div>

                     <div className="grid grid-cols-2 gap-4">
                        <FormField label="กลุ่มสินค้า" icon={TbLayoutGrid} required>
                            <LookupInput 
                                label="" 
                                placeholder="เลือกกลุ่มสินค้า..." 
                                value={String(form.group)} 
                                displayValue={groupLookupData.find(g => g.id === form.group || g.group_code === form.group)?.group_name}
                                onChange={() => {}} 
                                onSelect={(item) => setForm({...form, group: item.id as number})}
                                lookupTitle="เลือกกลุ่มสินค้า"
                                lookupData={groupLookupData as any}
                                lookupColumns={[
                                    { key: 'group_code', label: 'Code', width: '100px' },
                                    { key: 'group_name', label: 'ชื่อกลุ่ม' }
                                ]}
                            />
                        </FormField>
                        <FormField label="ยี่ห้อ" icon={TbTag} required>
                            <LookupInput 
                                label="" 
                                placeholder="เลือกยี่ห้อ..." 
                                value={String(form.brand)} 
                                displayValue={brandLookupData.find(b => b.id === form.brand || b.brand_id === form.brand)?.brand_name}
                                onChange={() => {}} 
                                onSelect={(item) => setForm({...form, brand: item.id as number})}
                                lookupTitle="เลือกยี่ห้อ"
                                lookupData={brandLookupData as any}
                                lookupColumns={[
                                    { key: 'brand_code', label: 'Code', width: '100px' },
                                    { key: 'brand_name', label: 'ชื่อยี่ห้อ' }
                                ]}
                            />
                        </FormField>
                     </div>

                     <FormField label="ใช้กับรุ่น" icon={TbBuildingWarehouse}>
                        <InputV4 value={form.model} onChange={(e) => setForm({...form, model: e.target.value})} placeholder="ระบุรุ่นรถ/สินค้า..." />
                     </FormField>
                </div>

                {/* Name & Units */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                    <div className="md:col-span-2">
                        <FormField label="ชื่อสินค้า (ไทย)" icon={TbNotes} required>
                            <InputV4 value={form.nameTh} onChange={(e) => setForm({...form, nameTh: e.target.value})} placeholder="ระบุชื่อภาษาไทย..." className="text-lg" />
                        </FormField>
                    </div>
                    <div className="md:col-span-2">
                        <FormField label="ชื่อสินค้า (Eng)" icon={TbNotes}>
                            <InputV4 value={form.nameEn} onChange={(e) => setForm({...form, nameEn: e.target.value})} placeholder="ระบุชื่อภาษาอังกฤษ..." />
                        </FormField>
                    </div>
                    <FormField label="หน่วยนับ (ไทย)" icon={TbArchive}>
                        <InputV4 value={form.unitTh} onChange={(e) => setForm({...form, unitTh: e.target.value})} placeholder="เช่น ชิ้น, อัน..." />
                    </FormField>
                    <FormField label="หน่วยนับ (Eng)" icon={TbArchive}>
                        <InputV4 value={form.unitEn} onChange={(e) => setForm({...form, unitEn: e.target.value})} placeholder="Unit..." />
                    </FormField>
                    <FormField label="รหัสเบอร์แทน" icon={TbHistory}>
                        <InputV4 value={form.substituteId} onChange={(e) => setForm({...form, substituteId: e.target.value})} placeholder="ระบุรหัสเบอร์แทน..." />
                    </FormField>
                    <FormField label="เบอร์เดิม" icon={TbHistory}>
                        <InputV4 value={form.oldPartNo} onChange={(e) => setForm({...form, oldPartNo: e.target.value})} placeholder="ระบุเบอร์เดิม..." />
                    </FormField>
                </div>
            </div>
        </div>
    );
};

export default ProductMasterForm;
