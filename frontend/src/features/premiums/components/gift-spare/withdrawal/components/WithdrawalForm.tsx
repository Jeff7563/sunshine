import React from 'react';
import { TbFileText, TbSearch, TbInfoCircle } from 'react-icons/tb';
import { FormRow } from '../../shared/components/FormRow';

interface WithdrawalFormProps {
    form: any;
    setForm: (val: any) => void;
    handleContractLookup: () => void;
}

const WithdrawalForm: React.FC<WithdrawalFormProps> = ({
    form,
    setForm,
    handleContractLookup
}) => {
    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 flex flex-col space-y-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -ml-16 -mt-16 opacity-50" />
            
            <div className="flex items-center gap-5 relative z-10">
                <div className="w-10 h-10 bg-orange-50 text-orange-600 flex items-center justify-center rounded-xl border border-orange-100 shadow-sm">
                    <TbFileText size={20} />
                </div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารใบเบิก</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 relative z-10">
                <FormRow label="ประเภทการขาย">
                    <div className="flex gap-2 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                        <button 
                            onClick={() => setForm({...form, saleType: 'retail'})}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all ${form.saleType === 'retail' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                        >
                            ขายปลีก
                        </button>
                        <button 
                            onClick={() => setForm({...form, saleType: 'wholesale'})}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-black transition-all ${form.saleType === 'wholesale' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                        >
                            ขายส่ง
                        </button>
                    </div>
                </FormRow>

                <FormRow label="ประเภทการขาย" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.saleTypeCode} onChange={(e) => setForm({...form, saleTypeCode: e.target.value})} />
                </FormRow>

                <FormRow label="สาขาที่เบิก" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.branch} onChange={(e) => setForm({...form, branch: e.target.value})} />
                </FormRow>

                <FormRow label="พนักงานขาย" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.salePerson} onChange={(e) => setForm({...form, salePerson: e.target.value})} />
                </FormRow>

                <FormRow label="รหัสลูกค้า" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.customerCode} onChange={(e) => setForm({...form, customerCode: e.target.value})} />
                </FormRow>

                <FormRow label="ชื่อลูกค้า">
                    <input className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-400 outline-none cursor-not-allowed" value={form.customerName} readOnly />
                </FormRow>

                <FormRow label="เลขถังรถ" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.tankNo} onChange={(e) => setForm({...form, tankNo: e.target.value})} />
                </FormRow>

                <FormRow label="วันที่เบิก">
                    <input type="date" className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
                </FormRow>

                <FormRow label="รหัสแคมเปญ" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.campaignCode} onChange={(e) => setForm({...form, campaignCode: e.target.value})} />
                </FormRow>

                <FormRow label="เลขที่สัญญา" icon={TbSearch}>
                    <div className="relative">
                        <input 
                            className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all pr-14" 
                            placeholder="CN-XXXX-XXXX"
                            value={form.contractNo}
                            onChange={(e) => setForm({...form, contractNo: e.target.value})}
                        />
                        <button 
                            onClick={handleContractLookup}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-orange-100 text-orange-600 rounded-xl hover:bg-orange-200 transition-all"
                        >
                            <TbSearch size={18} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="สถานที่ส่งสินค้า" icon={TbSearch}>
                    <input className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.shippingLocation} onChange={(e) => setForm({...form, shippingLocation: e.target.value})} />
                </FormRow>
            </div>

            <div className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 space-y-6 relative z-10">
                <div className="flex items-center gap-3 mb-2">
                    <TbInfoCircle className="text-orange-500" size={18} />
                    <span className="text-sm font-semibold text-slate-700">เกณฑ์การให้ส่วนลด</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { id: 'A', label: 'ยึดตามรหัสลูกค้า' },
                        { id: 'C', label: 'ยึดตามกลุ่มลูกค้า' },
                        { id: 'B', label: 'ยึดตามประเภทขาย' },
                        { id: 'D', label: 'D).B+C+กลุ่มสินค้า' },
                    ].map((rule) => (
                        <button 
                            key={rule.id}
                            onClick={() => setForm({...form, discountRule: rule.id})}
                            className={`px-4 py-4 rounded-2xl text-sm font-semibold transition-all border ${form.discountRule === rule.id ? 'bg-orange-600 border-orange-500 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-700 hover:border-orange-300'}`}
                        >
                            {rule.id}). {rule.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default WithdrawalForm;
