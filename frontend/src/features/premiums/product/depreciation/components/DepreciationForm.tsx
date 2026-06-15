import React from 'react';
import { TbSearch, TbFileText, TbTrendingDown, TbPlus, TbInfoCircle, TbBox } from 'react-icons/tb';
import { DepreciationProduct } from '../mockData';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { LookupField } from '@/features/stock/components';


export const FieldLabel = ({ children }: any) => (
    <label className="text-base font-medium text-gray-600 min-w-[120px] text-right">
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
            className={`text-base font-normal w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-primary-500 focus:ring-1 focus:ring-primary-200 outline-none transition-all`}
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
    selectedProduct?: DepreciationProduct;
    onItemSearch: () => void;
}

const DepreciationForm: React.FC<DepreciationFormProps> = ({
    form,
    setForm,
    selectedItemCode,
    selectedProduct,
    onItemSearch
}) => {
    return (
        <div className="grid grid-cols-12 gap-12 animate-in slide-in-from-bottom-4 duration-700">
            {/* Left & Middle Sections: Form Fields */}
            <div className="col-span-8 bg-white border border-slate-100 rounded-[2.5rem] p-12 shadow-sm grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 text-slate-50/50 pointer-events-none">
                    <TbFileText size={120} />
                </div>

                {/* Document Information Group */}
                <div className="xl:col-span-2 flex items-center gap-4 pb-2">
                    <div className="w-1.5 h-6 bg-primary-500 rounded-full" />
                    <SectionTitle as="h3" className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">ข้อมูลการบันทึก</SectionTitle>
                </div>

                <LookupField 
                    label="สาขาที่ดำเนินการ"
                    value={form.branch === 'RT' ? 'สาขา RT (Retail)' : form.branch}
                    onClick={() => {}}
                />

                <LookupField 
                    label="พนักงานผู้ทำรายการ"
                    value="SP137 (สมพร ใจดี)"
                    onClick={() => {}}
                />

                <div className="space-y-2">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">วันที่บันทึก</label>
                    <div className="relative group">
                        <input 
                            type="date"
                            value={form.depDate}
                            onChange={(e) => setForm({ ...form, depDate: e.target.value })}
                            className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-normal text-sm text-slate-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm" 
                        />
                    </div>
                </div>

                <LookupField 
                    label="คลังสินค้า"
                    value={form.warehouse}
                    onClick={() => {}}
                />

                {/* Item Details Group */}
                <div className="xl:col-span-2 flex items-center gap-4 pb-2 mt-4">
                    <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                    <SectionTitle as="h3" className="text-sm font-black text-slate-800 uppercase tracking-[0.2em]">รายละเอียดสินค้าและอัตราลด</SectionTitle>
                </div>

                <LookupField 
                    label="รหัสสินค้าพรีเมียม / อะไหล่"
                    value={selectedItemCode || 'คลิกเพื่อเลือกสินค้า...'}
                    onClick={onItemSearch}
                />

                <div className="space-y-2">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">จำนวนที่บันทึก</label>
                    <div className="relative">
                        <input 
                            type="number"
                            defaultValue="1"
                            className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-normal text-sm text-slate-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm" 
                        />
                        <TbPlus className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">อัตราลดสภาพ (%)</label>
                    <div className="relative">
                        <input 
                            type="number"
                            defaultValue="10"
                            className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-normal text-sm text-rose-600 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 transition-all shadow-sm" 
                        />
                        <TbTrendingDown className="absolute right-4 top-1/2 -translate-y-1/2 text-rose-300" size={18} />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-medium text-slate-400 uppercase tracking-widest px-1">เอกสารอ้างอิง</label>
                    <input 
                        value={form.refDoc}
                        onChange={(e) => setForm({ ...form, refDoc: e.target.value })}
                        placeholder="ระบุเลขที่เอกสารอ้างอิง..."
                        className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-normal text-sm text-slate-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all shadow-sm" 
                    />
                </div>

                {selectedProduct && (
                    <div className="xl:col-span-2 p-6 bg-blue-50 border border-blue-100 rounded-3xl flex items-start gap-5 animate-in fade-in slide-in-from-left-4 duration-500">
                        <div className="p-3 bg-white rounded-2xl shadow-sm text-blue-500">
                            <TbBox size={24} />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between items-center mb-1">
                                <SectionTitle as="h4" className="font-black text-slate-800 text-base">{selectedProduct.name}</SectionTitle>
                                <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest">{selectedProduct.category}</span>
                            </div>
                            <div className="grid grid-cols-3 gap-8 pt-2">
                                <div>
                                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">รหัสสินค้า</BodyText>
                                    <BodyText className="font-medium text-slate-700">{selectedProduct.code}</BodyText>
                                </div>
                                <div>
                                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">คงเหลือในคลัง</BodyText>
                                    <BodyText className="font-medium text-slate-700">{selectedProduct.stock} รายการ</BodyText>
                                </div>
                                <div>
                                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">ราคาทุน</BodyText>
                                    <BodyText className="font-medium text-slate-900 text-base">฿{selectedProduct.unitPrice.toLocaleString()}</BodyText>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Column: Status & Remark */}
            <div className="col-span-4 space-y-6">
                <div className="bg-[#fffbf2] border-2 border-primary-200 rounded-[2.5rem] p-10 flex flex-col items-center gap-4 shadow-xl shadow-primary-900/5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 text-primary-200/40 pointer-events-none">
                        <TbTrendingDown size={100} />
                    </div>
                    <span className="text-[11px] font-black text-primary-400 uppercase tracking-[0.3em] relative z-10">สถานะรายการ</span>
                    <span className="text-3xl font-black text-primary-600 tracking-tighter relative z-10 uppercase">รอดำเนินการ</span>
                </div>

                <div className="bg-[#fffbf2] rounded-[2.5rem] border border-primary-200 p-10 space-y-10 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 text-primary-100 opacity-50 pointer-events-none">
                        <TbFileText size={120} />
                    </div>
                    
                    <div className="p-6 bg-primary-100/40 rounded-2xl border border-primary-200/60 flex items-start gap-4 relative z-10">
                        <TbInfoCircle className="text-primary-500 shrink-0 mt-1" size={24} />
                        <BodyText className="text-[11px] font-medium text-primary-700 leading-relaxed uppercase tracking-tight">
                            ระบบจะทำการปรับลดมูลค่าสินค้าตามอัตราที่ระบุ และบันทึกประวัติการเปลี่ยนแปลงทันที
                        </BodyText>
                    </div>

                    <div className="space-y-4 relative z-10">
                        <label className="text-[11px] font-medium text-primary-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                            <TbFileText size={16} /> หมายเหตุ / เหตุผล
                        </label>
                        <textarea 
                            className="w-full h-52 p-6 bg-white border border-primary-200 rounded-[2rem] text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-400 transition-all resize-none shadow-inner"
                            placeholder="ระบุเหตุผล เช่น สินค้าชำรุด, ตกรุ่น..."
                            value={form.remark}
                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DepreciationForm;