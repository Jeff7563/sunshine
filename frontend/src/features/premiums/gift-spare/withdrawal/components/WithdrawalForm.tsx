/**
 * คอมโพเนนต์: แบบฟอร์มบันทึกใบเบิก (Withdrawal Form)
 * ทำหน้าที่รับข้อมูลเอกสารการเบิกสินค้าพรีเมียม รวมถึงข้อมูลผู้เบิกและลูกค้า
 */
import React from 'react';
import { TbFileText, TbInfoCircle, TbFolder } from 'react-icons/tb';
import { FormRow } from '../../shared/components/FormRow';

interface WithdrawalFormProps {
    form: any;
    setForm: (val: any) => void;
    handleContractLookup: () => void;
    onLookupSaleType: () => void;
    onLookupBranch: () => void;
    onLookupSalePerson: () => void;
    onLookupCustomer: () => void;
    onLookupVehicle: () => void;
    onLookupCampaign: () => void;
    onLookupLocation: () => void;
}

const WithdrawalForm: React.FC<WithdrawalFormProps> = ({
    form,
    setForm,
    handleContractLookup,
    onLookupSaleType,
    onLookupBranch,
    onLookupSalePerson,
    onLookupCustomer,
    onLookupVehicle,
    onLookupCampaign,
    onLookupLocation
}) => {
    return (
        <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-8 flex flex-col space-y-8 relative">
            <div className="absolute top-0 left-0 w-32 h-32 bg-orange-50 rounded-full blur-3xl -ml-16 -mt-16 opacity-50" />
            
            <div className="flex items-center gap-5 relative z-10">
                <div className="w-10 h-10 bg-orange-50 text-orange-600 flex items-center justify-center rounded-xl border border-orange-100 shadow-sm">
                    <TbFileText size={20} />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารใบเบิก</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 relative z-10">
                <FormRow label="ประเภทการขาย">
                    <div className="flex gap-2 p-1 bg-slate-50 border border-slate-100 rounded-xl">
                        <button 
                            onClick={() => setForm({...form, saleType: 'retail'})}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all ${form.saleType === 'retail' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                        >
                            ขายปลีก
                        </button>
                        <button 
                            onClick={() => setForm({...form, saleType: 'wholesale'})}
                            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all ${form.saleType === 'wholesale' ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-400'}`}
                        >
                            ขายส่ง
                        </button>
                    </div>
                </FormRow>

                <FormRow label="ประเภทการขาย">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.saleTypeCode} onChange={(e) => setForm({...form, saleTypeCode: e.target.value})} />
                        <button onClick={onLookupSaleType} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="สาขาที่เบิก">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.branch} onChange={(e) => setForm({...form, branch: e.target.value})} />
                        <button onClick={onLookupBranch} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="พนักงานขาย">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.salePerson} onChange={(e) => setForm({...form, salePerson: e.target.value})} />
                        <button onClick={onLookupSalePerson} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="รหัสลูกค้า">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.customerCode} onChange={(e) => setForm({...form, customerCode: e.target.value})} />
                        <button onClick={onLookupCustomer} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="ชื่อลูกค้า">
                    <input className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-400 outline-none cursor-not-allowed" value={form.customerName} readOnly />
                </FormRow>

                <FormRow label="เลขถังรถ">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.tankNo} onChange={(e) => setForm({...form, tankNo: e.target.value})} />
                        <button onClick={onLookupVehicle} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="วันที่เบิก">
                    <input type="date" className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} />
                </FormRow>

                <FormRow label="รหัสแคมเปญ">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.campaignCode} onChange={(e) => setForm({...form, campaignCode: e.target.value})} />
                        <button onClick={onLookupCampaign} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="เลขที่สัญญา">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input 
                            className="flex-1 px-5 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                            placeholder="CN-XXXX-XXXX"
                            value={form.contractNo}
                            onChange={(e) => setForm({...form, contractNo: e.target.value})}
                        />
                        <button 
                            onClick={handleContractLookup}
                            type="button"
                            className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer"
                        >
                            <TbFolder size={22} />
                        </button>
                    </div>
                </FormRow>

                <FormRow label="สถานที่ส่งสินค้า">
                    <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm group">
                        <input className="flex-1 px-5 py-3.5 text-sm font-medium border-none outline-none bg-transparent text-slate-800" value={form.shippingLocation} onChange={(e) => setForm({...form, shippingLocation: e.target.value})} />
                        <button onClick={onLookupLocation} type="button" className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0 shadow-sm cursor-pointer">
                            <TbFolder size={22} />
                        </button>
                    </div>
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
