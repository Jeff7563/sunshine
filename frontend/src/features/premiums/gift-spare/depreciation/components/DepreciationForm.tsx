import React from 'react';
import { TbSearch } from 'react-icons/tb';

interface DepreciationProduct {
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
}

export const FieldLabel = ({ children }: any) => (
    <label className="text-base font-semibold text-gray-600 min-w-[120px] text-right">
        {children}
    </label>
);

export const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
    <div className="flex-1 relative">
        <input 
            type={type} 
            value={value}
            onChange={(e) => onChange && onChange(e.target.value)}
            readOnly={readOnly}
            placeholder={placeholder}
            className={`text-base font-semibold w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all`}
        />
        {Icon && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon size={16} />
            </div>
        )}
    </div>
);

interface DepreciationFormProps {
    form: any;
    setForm: (val: any) => void;
    selectedItemCode: string;
    setSelectedItemCode: (val: string) => void;
    selectedProduct?: DepreciationProduct;
}

const DepreciationForm: React.FC<DepreciationFormProps> = ({
    form,
    setForm,
    selectedItemCode,
    setSelectedItemCode,
    selectedProduct
}) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
            {/* Left Column */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <FieldLabel>สาขาที่บันทึก</FieldLabel>
                    <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                </div>
                <div className="flex items-center gap-3">
                    <FieldLabel>พนักงานรับ</FieldLabel>
                    <FormInputField value={form.employee} readOnly />
                </div>
                <div className="flex items-center gap-3">
                    <FieldLabel>วันที่บันทึก</FieldLabel>
                    <FormInputField value={form.depDate} type="date" />
                </div>
                <div className="flex items-center gap-3">
                    <FieldLabel>คลัง/โกดัง</FieldLabel>
                    <FormInputField value={form.warehouse} icon={TbSearch} />
                </div>
                <div className="flex items-center gap-3 pt-2">
                    <FieldLabel>ประเภทรายการ</FieldLabel>
                    <div className="flex gap-4 items-center">
                         <label className="flex items-center gap-1.5 text-base font-semibold cursor-pointer text-gray-600"><input type="radio" checked readOnly /> ปกติ</label>
                         <label className="flex items-center gap-1.5 text-base font-semibold cursor-pointer text-gray-400"><input type="radio" readOnly /> อื่นๆ</label>
                    </div>
                </div>
            </div>

            {/* Middle Column */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <FieldLabel>เอกสารอ้างอิง</FieldLabel>
                    <FormInputField value={form.refDoc} placeholder="ถ้ามี..." />
                </div>
                <div className="flex items-center gap-3">
                    <FieldLabel>รหัสพรีเมียม</FieldLabel>
                    <FormInputField value={selectedItemCode} onChange={(v:any) => setSelectedItemCode(v)} icon={TbSearch} />
                </div>
                {selectedProduct && (
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-lg space-y-2 ml-[120px] animate-in fade-in duration-300">
                        <p className="text-base font-semibold text-orange-600">ข้อมูลพรีวิวสินค้า</p>
                        <p className="text-base font-semibold text-gray-800">{selectedProduct.name}</p>
                        <div className="flex justify-between text-sm font-semibold pt-1">
                            <span className="text-gray-400">คงเหลือ: <span className="text-gray-800">{selectedProduct.stock}</span></span>
                            <span className="text-gray-400">ต้นทุน: <span className="text-gray-800">฿{selectedProduct.unitPrice}</span></span>
                        </div>
                    </div>
                )}
                <div className="flex items-center gap-3">
                    <FieldLabel>จำนวนที่บันทึก</FieldLabel>
                    <FormInputField type="number" defaultValue="1" />
                </div>
                <div className="flex items-center gap-3">
                    <FieldLabel>อัตราลด (%)</FieldLabel>
                    <FormInputField type="number" defaultValue="10" />
                </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <FieldLabel>เลขที่เอกสาร</FieldLabel>
                    <input value={form.docNo} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-base font-semibold outline-none" readOnly />
                </div>
                <div className="border border-gray-200 p-4 rounded bg-gray-50 space-y-4">
                    <div className="space-y-2">
                        <p className="text-base font-semibold text-gray-400 text-center">สถานะการบันทึก</p>
                        <div className="flex justify-center gap-4">
                            <span className="px-6 py-1.5 bg-orange-600 text-white rounded-full text-base font-semibold shadow-sm">รอดำเนินการ</span>
                        </div>
                    </div>
                </div>
                <div className="pt-2">
                    <p className="text-base font-semibold text-gray-500 mb-1 ml-1">หมายเหตุ / เหตุผลการบันทึก</p>
                    <textarea 
                        className="text-base font-semibold w-full p-4 border border-gray-300 rounded-lg h-32 outline-none focus:border-orange-500 bg-gray-50/30" 
                        placeholder="ระบุเหตุผล เช่น สินค้าชำรุด, ตกรุ่น..." 
                        value={form.remark} 
                        onChange={(e) => setForm({...form, remark: e.target.value})}
                    ></textarea>
                </div>
            </div>
        </div>
    );
};

export default DepreciationForm;
