/**
 * คอมโพเนนต์ฟอร์มข้อมูลสินค้าสาขา (Branch Product Form)
 * ทำหน้าที่รับข้อมูลรายละเอียดสินค้าที่ปรับแต่งเฉพาะสาขา เช่น จุดจัดเก็บ และรหัสแทนกัน
 */
import React from 'react';
import { TbBuildingWarehouse, TbMapPin, TbTag, TbNotes, TbLayoutGrid, TbTruckDelivery, TbArchive, TbHistory } from 'react-icons/tb';
import { BranchProduct } from '../types';
import LookupInput from '../../../../components/LookupInput';

const branchLookupData: Array<{ id?: number | string; branch_id?: number | string; branch_name?: string; branch_code?: string }> = [];

interface BranchProductFormProps {
    form: BranchProduct;
    setForm: (val: BranchProduct) => void;
}

const FormField = ({ label, children, icon: Icon }: any) => (
    <div className="flex flex-col gap-2 group">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 group-focus-within:text-orange-500 transition-colors">
            {Icon && <Icon size={12} />}
            {label}
        </label>
        {children}
    </div>
);

const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input 
        {...props}
        className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.className || ''}`}
    />
);

const BranchProductForm: React.FC<BranchProductFormProps> = ({
    form,
    setForm
}) => {
    return (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* 1. Branch & Basic Identification */}
            <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-5 pointer-events-none">
                    <TbBuildingWarehouse size={160} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10 items-end">
                    <div className="md:col-span-4">
                        <FormField label="เลือกสาขา" icon={TbMapPin}>
                            <LookupInput 
                                label="" 
                                placeholder="เลือกสาขาที่บันทึก..." 
                                value={String(form.branchId)} 
                                displayValue={branchLookupData.find(b => b.id === form.branchId || b.branch_id === form.branchId)?.branch_name}
                                onChange={() => {}} 
                                onSelect={(item) => setForm({...form, branchId: item.id as number, branchName: item.branch_name as string})}
                                lookupTitle="เลือกสาขา"
                                lookupData={branchLookupData as any}
                                lookupColumns={[
                                    { key: 'branch_code', label: 'Code', width: '100px' },
                                    { key: 'branch_name', label: 'ชื่อสาขา' }
                                ]}
                            />
                        </FormField>
                    </div>
                    <div className="md:col-span-3">
                        <FormField label="รหัสสินค้า" icon={TbTag}>
                            <InputV4 value={form.itemId} onChange={(e) => setForm({...form, itemId: e.target.value})} className="font-black text-orange-600" />
                        </FormField>
                    </div>
                    <div className="md:col-span-4">
                        <FormField label="ชื่อสินค้า (ไทย)" icon={TbNotes}>
                            <InputV4 value={form.nameTh} readOnly className="bg-slate-50 border-dashed" />
                        </FormField>
                    </div>
                    <div className="md:col-span-2">
                        <FormField label="เกรดสินค้า" icon={TbTag}>
                            <InputV4 value={form.grade} onChange={(e) => setForm({...form, grade: e.target.value})} className="bg-rose-50 border-rose-100 text-rose-600 text-center" />
                        </FormField>
                    </div>
                </div>
            </div>

            {/* 2. Group / Brand / Units / Shelf */}
            <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-8 relative overflow-hidden">
                <FormField label="กลุ่มสินค้า" icon={TbLayoutGrid}>
                    <InputV4 value={form.group} readOnly className="bg-slate-50 border-dashed" />
                </FormField>
                <FormField label="ยี่ห้อ" icon={TbTag}>
                    <InputV4 value={form.brand} readOnly className="bg-slate-50 border-dashed" />
                </FormField>
                <FormField label="ใช้กับรุ่น" icon={TbTruckDelivery}>
                    <InputV4 value={form.model} readOnly className="bg-slate-50 border-dashed" />
                </FormField>

                <FormField label="หน่วยนับ (ไทย)" icon={TbArchive}>
                    <InputV4 value={form.unitTh} readOnly className="bg-slate-50 border-dashed" />
                </FormField>
                <FormField label="หน่วยนับ (Eng)" icon={TbArchive}>
                    <InputV4 value={form.unitEn} readOnly className="bg-slate-50 border-dashed" />
                </FormField>
                <FormField label="รหัสเบอร์แทน" icon={TbHistory}>
                    <InputV4 value={form.substituteId} readOnly className="bg-slate-50 border-dashed" />
                </FormField>

                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
                    <FormField label="ชั้นเก็บสินค้า 1" icon={TbBuildingWarehouse}>
                        <InputV4 value={form.shelf1} onChange={(e) => setForm({...form, shelf1: e.target.value})} placeholder="ระบุตำแหน่งจัดเก็บ 1..." />
                    </FormField>
                    <FormField label="ชั้นเก็บสินค้า 2" icon={TbBuildingWarehouse}>
                        <InputV4 value={form.shelf2} onChange={(e) => setForm({...form, shelf2: e.target.value})} placeholder="ระบุตำแหน่งจัดเก็บ 2..." />
                    </FormField>
                </div>
            </div>
        </div>
    );
};

export default BranchProductForm;
