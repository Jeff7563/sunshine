import { SectionTitle } from '@/components';
/**
 * Component "ฟอร์มจัดการสต๊อก" (Stock Forms)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับการทำรายการเกี่ยวกับสต๊อกสินค้า ได้แก่:
 * 1. ฟอร์มตัดจ่ายของแถมค้างรับ (Cut Pending)
 * 2. ฟอร์มบันทึกค่าเสื่อมสภาพสินค้า (Depreciation)
 */
import React from 'react';
import {
    TbBox, TbPlus, TbFileText, TbHistory, TbTrendingDown, TbArrowLeft, TbCheck
} from 'react-icons/tb';

interface FormInputProps {
    label: string;
    value: any;
    onChange: (e: any) => void;
    placeholder?: string;
    type?: string;
    icon?: any;
}

const FormInput = ({ label, value, onChange, placeholder, type = "text", icon: Icon }: FormInputProps) => (
    <div className="space-y-1.5 flex-1 min-w-[240px]">
        <label className="text-sm font-medium text-gray-500 ml-1 uppercase tracking-wide">{label}</label>
        <div className="relative group">
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className="text-sm font-normal w-full pl-4 pr-10 py-3 bg-white text-gray-800 border border-gray-200 rounded-xl shadow-sm focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all"
            />
            {Icon && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-hover:text-primary-500 transition-colors">
                    <Icon size={18} />
                </div>
            )}
        </div>
    </div>
);

interface StockFormsProps {
    view: 'cut-pending' | 'depreciation';
    onBack: () => void;
    onSave: (title: string, callback: () => void) => void;
    cutForm: any;
    setCutForm: (form: any) => void;
    depreciationForm: any;
    setDepreciationForm: (form: any) => void;
    onUpdateStock: (code: string, qty: number) => void;
}

const StockForms: React.FC<StockFormsProps> = ({
    view, onBack, onSave, cutForm, setCutForm, depreciationForm, setDepreciationForm, onUpdateStock
}) => {
    return (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
            <div className="flex items-center justify-between bg-white p-4 border border-gray-300 rounded shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded text-gray-500 transition-all"><TbArrowLeft size={24} /></button>
                    <div>
                        <SectionTitle className="text-xl font-semibold text-gray-800 tracking-tight">
                            {view === 'cut-pending' && 'ตัดจ่ายของแถมค้าง'}
                            {view === 'depreciation' && 'บันทึกค่าเสื่อมสภาพสินค้า'}
                        </SectionTitle>
                        <p className="text-sm font-semibold text-gray-400 mt-0.5">Premium Inventory Transaction</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={onBack} className="px-6 py-2 bg-white border border-gray-300 text-gray-500 rounded text-base font-semibold hover:bg-gray-50">ยกเลิก</button>
                    <button
                        onClick={() => onSave('บันทึกรายการ', () => {
                            const currentForm = view === 'cut-pending' ? cutForm : depreciationForm;
                            onUpdateStock(currentForm.itemCode, currentForm.qty);
                        })}
                        className="flex items-center gap-2 px-8 py-2 bg-primary-500 text-white rounded text-base font-semibold hover:bg-black shadow-md"
                    >
                        <TbCheck size={20} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>

            <div className="bg-white border border-gray-300 rounded shadow-sm overflow-hidden p-8">
                {view === 'cut-pending' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <FormInput label="รหัสสินค้า" value={cutForm.itemCode} onChange={(e) => setCutForm({ ...cutForm, itemCode: e.target.value })} icon={TbBox} placeholder="ระบุรหัสสินค้าที่ต้องการตัดจ่าย" />
                        <FormInput label="จำนวน" value={cutForm.qty} type="number" onChange={(e) => setCutForm({ ...cutForm, qty: Number(e.target.value) || 0 })} icon={TbPlus} />
                        <FormInput label="เลขที่สัญญา" value={cutForm.contractNo} onChange={(e) => setCutForm({ ...cutForm, contractNo: e.target.value })} icon={TbFileText} placeholder="อ้างอิงใบสัญญาขาย" />
                        <FormInput label="PORT" value={cutForm.port} onChange={(e) => setCutForm({ ...cutForm, port: e.target.value })} icon={TbHistory} placeholder="ระบุ PORT การจัดส่ง" />
                    </div>
                )}

                {view === 'depreciation' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <FormInput label="รหัสสินค้า" value={depreciationForm.itemCode} onChange={(e) => setDepreciationForm({ ...depreciationForm, itemCode: e.target.value })} icon={TbBox} />
                        <FormInput label="จำนวนสินค้า" value={depreciationForm.qty} type="number" onChange={(e) => setDepreciationForm({ ...depreciationForm, qty: Number(e.target.value) || 0 })} icon={TbPlus} />
                        <FormInput label="อัตราค่าเสื่อม (%)" value={depreciationForm.rate} type="number" onChange={(e) => setDepreciationForm({ ...depreciationForm, rate: Number(e.target.value) || 0 })} icon={TbTrendingDown} />
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-base font-medium text-gray-500">เหตุผลการปรับปรุง</label>
                            <textarea className="text-base font-normal w-full p-4 border border-gray-300 rounded h-32 focus:border-primary-500 outline-none shadow-sm" placeholder="ระบุเหตุผล เช่น สินค้าชำรุดจากการขนส่ง, เก่าเก็บ ฯลฯ" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StockForms;
