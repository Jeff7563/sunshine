/**
 * คอมโพเนนต์ฟอร์มโปรโมชัน (Promotion Form)
 * ทำหน้าที่แสดงแบบฟอร์มสำหรับสร้างหรือแก้ไขแคมเปญโปรโมชัน
 */
import React from 'react';
import { TbX, TbPrinter, TbChartBar, TbHistory, TbPlus, TbTrash, TbSearch, TbCheck } from 'react-icons/tb';
import { PromotionConfig, PromotionType } from '../types';
import { PRODUCT_OPTIONS } from '@/mocks';

interface PromotionFormProps {
    form: any;
    setForm: (val: any) => void;
    entryTab: 'info' | 'products';
    setEntryTab: (val: 'info' | 'products') => void;
    selectedPromo: PromotionConfig | null;
    onBack: () => void;
    onInquiry: () => void;
    onSubmit: () => void;
}

const FieldLabel = ({ children }: any) => (
    <label className="text-sm font-bold text-gray-600 min-w-[120px] text-right">
        {children}
    </label>
);

const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
    <div className="flex-1 relative">
        <input 
            type={type} 
            value={value}
            onChange={(e) => onChange && onChange(e.target.value)}
            readOnly={readOnly}
            placeholder={placeholder}
            className={`w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-sm`}
        />
        {Icon && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                <Icon size={16} />
            </div>
        )}
    </div>
);

const PromotionForm: React.FC<PromotionFormProps> = ({
    form,
    setForm,
    entryTab,
    setEntryTab,
    selectedPromo,
    onBack,
    onInquiry,
    onSubmit
}) => {
    return (
        <div className="max-w-full mx-auto bg-white border border-gray-300 rounded shadow-md overflow-hidden flex flex-col animate-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                        {selectedPromo ? 'แก้ไขแคมเปญโปรโมชัน' : 'สร้างแคมเปญโปรโมชันใหม่'}
                    </h2>
                </div>
                <button onClick={onBack} className="text-gray-500 hover:text-red-600 transition-colors">
                    <TbX size={18} />
                </button>
            </div>

            {/* Tabs */}
            <div className="flex bg-gray-50 border-b border-gray-300">
                <button 
                    onClick={() => setEntryTab('info')}
                    className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                    ข้อกำหนดแคมเปญ
                </button>
                <button 
                    onClick={() => setEntryTab('products')}
                    className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'products' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                >
                    สินค้าที่ร่วมรายการ
                </button>
            </div>

            {/* Body */}
            <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                {entryTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <FieldLabel>ชื่อแคมเปญ</FieldLabel>
                                <FormInputField value={form.name} onChange={(v:any) => setForm({...form, name: v})} placeholder="เช่น Summer Sale..." />
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>ประเภทโปร</FieldLabel>
                                <div className="flex bg-gray-100 p-1 rounded gap-1 flex-1">
                                    {(['discount', 'buy-gift'] as PromotionType[]).map(t => (
                                        <button 
                                            key={t}
                                            onClick={() => setForm({...form, type: t})}
                                            className={`flex-1 py-1.5 rounded text-[10px] font-bold uppercase transition-all ${form.type === t ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                                        >
                                            {t === 'discount' ? 'ส่วนลด' : 'ซื้อแถม'}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>สาขาที่ร่วม</FieldLabel>
                                <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>กลุ่มลูกค้า</FieldLabel>
                                <FormInputField value={form.customerGroup} onChange={(v:any) => setForm({...form, customerGroup: v})} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <FieldLabel>วันที่เริ่ม</FieldLabel>
                                <FormInputField type="date" value={form.startDate} onChange={(v:any) => setForm({...form, startDate: v})} />
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>วันที่สิ้นสุด</FieldLabel>
                                <FormInputField type="date" value={form.endDate} onChange={(v:any) => setForm({...form, endDate: v})} />
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>ซื้อขั้นต่ำ (฿)</FieldLabel>
                                <FormInputField type="number" value={form.minPurchase} onChange={(v:any) => setForm({...form, minPurchase: Number(v)})} />
                            </div>
                            <div className="flex items-center gap-3">
                                <FieldLabel>ส่วนลด (%)</FieldLabel>
                                <FormInputField type="number" value={form.discountPercent} onChange={(v:any) => setForm({...form, discountPercent: Number(v)})} />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <FieldLabel>รหัสโปรโมชัน</FieldLabel>
                                <input value={selectedPromo ? `PRM-${selectedPromo.id}` : 'NEW-PROMO'} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-sm font-bold outline-none" readOnly />
                            </div>
                            <div className="border border-gray-200 p-4 rounded bg-gray-50 text-center space-y-2">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Campaign Status</p>
                                <span className="px-6 py-1 bg-blue-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm inline-block">รอดำเนินการ</span>
                            </div>
                            <div className="pt-2">
                                <p className="text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-widest ml-1">เงื่อนไขเพิ่มเติม</p>
                                <textarea className="w-full p-3 border border-gray-300 rounded text-sm h-32 outline-none focus:border-orange-500 bg-gray-50/30" placeholder="ระบุรายละเอียด เช่น เฉพาะเงินสดเท่านั้น..."></textarea>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center bg-gray-50 p-6 border border-gray-300 rounded">
                            <p className="text-sm font-bold text-gray-600">เลือกสินค้าที่ร่วมรายการแคมเปญนี้</p>
                            <span className="text-xs font-black text-orange-600 uppercase tracking-widest">{form.products.length} รายการที่เลือก</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {PRODUCT_OPTIONS.map(p => {
                                const isSelected = form.products.includes(p);
                                return (
                                    <button 
                                        key={p}
                                        onClick={() => setForm({...form, products: isSelected ? form.products.filter((x:any) => x !== p) : [...form.products, p]})}
                                        className={`p-6 border-2 rounded-xl transition-all flex flex-col items-center gap-4 ${isSelected ? 'bg-orange-50 border-orange-500' : 'bg-white border-gray-100 hover:border-gray-200'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isSelected ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-300'}`}>
                                            {isSelected ? <TbCheck size={20} /> : <TbPlus size={20} />}
                                        </div>
                                        <span className={`font-black text-sm ${isSelected ? 'text-orange-600' : 'text-gray-400'}`}>{p}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Footer Buttons */}
            <div className="bg-[#0f172a] p-4 flex justify-between items-center">
                <div className="flex gap-2">
                    <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbPrinter size={20} /></button>
                    <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbChartBar size={20} /></button>
                    <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbHistory size={20} /></button>
                </div>
                <div className="flex gap-2.5">
                    <button onClick={() => setForm({...form, name: '', products: []})} className="flex items-center gap-2.5 px-8 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg"><TbPlus size={18} /> เพิ่ม</button>
                    <button className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-slate-500 rounded font-bold cursor-not-allowed border border-slate-600"><TbTrash size={18} /> ลบ</button>
                    <button onClick={onInquiry} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600"><TbSearch size={18} /> สอบถาม</button>
                    <button onClick={onSubmit} className="flex items-center gap-2.5 px-10 py-2.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-lg"><TbCheck size={18} /> บันทึก</button>
                    <button onClick={onBack} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbX size={18} /> ยกเลิก</button>
                    <button onClick={onBack} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbX size={18} /> ออก</button>
                </div>
            </div>
        </div>
    );
};

export default PromotionForm;
