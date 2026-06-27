import React, { useState } from 'react';
import NotifySave from '@/components/notifysave/NotifySave';
import CustomerProfileConfirmModal from "../modals/CustomerProfileConfirmModal";
import type { CustomerAddress, CustomerEntityTab, CustomerProfileForm } from "../../types";

interface CustomerSalesInfoTabProps {
    saving?: boolean;
    editingId: number | null;
    entityTab: CustomerEntityTab;
    onCancel: () => void;
    onSubmit: () => void;
    formData: CustomerProfileForm;
    previewAddresses: Record<string, CustomerAddress | null | undefined>;
    showSalesLevel?: boolean;
}

const CustomerSalesInfoTab: React.FC<CustomerSalesInfoTabProps> = ({
    saving,
    editingId,
    entityTab,
    onCancel,
    onSubmit,
    formData,
    previewAddresses,
    showSalesLevel = false
}) => {
    const [saleLevel, setSaleLevel] = useState('ระดับ 2');
    const [status, setStatus] = useState('ทั่วไป/เยี่ยมโชว์รูม');
    const [limitCheck, setLimitCheck] = useState('เตือน');
    
    const [salesZone, setSalesZone] = useState('');
    const [discountPercent, setDiscountPercent] = useState('');
    const [creditDays, setCreditDays] = useState('');
    const [outstandingAmount, setOutstandingAmount] = useState('');
    const [hobby, setHobby] = useState('');
    const [lastSaleDate, setLastSaleDate] = useState('');
    const [creditLimit, setCreditLimit] = useState('');
    const [creditBalance, setCreditBalance] = useState('');
    const [mailLetter, setMailLetter] = useState(false);

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm space-y-8 animate-in fade-in duration-300">
            <div>
                <h3 className="text-lg font-bold text-slate-800 border-b pb-3 mb-6">ข้อมูลระดับการขายและเครดิต</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* ระดับราคาขาย */}
                    {showSalesLevel && (
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-semibold text-slate-700">ระดับราคาขาย</label>
                            <select 
                                value={saleLevel}
                                onChange={(e) => setSaleLevel(e.target.value)}
                                className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            >
                                <option>ระดับ 1</option>
                                <option>ระดับ 2</option>
                                <option>ระดับ 3</option>
                                <option>ระดับ 4</option>
                            </select>
                        </div>
                    )}

                    {/* สถานะ */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">สถานะ</label>
                        <select 
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        >
                            <option>ทั่วไป/เยี่ยมโชว์รูม</option>
                            <option>คาดหวัง (Prospect)</option>
                            <option>เป็นลูกค้าแล้ว</option>
                        </select>
                    </div>

                    {/* ตรวจสอบวงเงินก่อนขาย */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">ตรวจสอบวงเงินก่อนขาย</label>
                        <select 
                            value={limitCheck}
                            onChange={(e) => setLimitCheck(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        >
                            <option>เตือน</option>
                            <option>Lock ห้ามขาย</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* เขตการขาย */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">เขตการขาย</label>
                        <input 
                            type="text" 
                            value={salesZone}
                            onChange={(e) => setSalesZone(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="ระบุเขตการขาย..."
                        />
                    </div>

                    {/* % ส่วนลด */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">% ส่วนลด</label>
                        <input 
                            type="number" 
                            value={discountPercent}
                            onChange={(e) => setDiscountPercent(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="0.00"
                        />
                    </div>

                    {/* เครดิต(วัน) */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">เครดิต (วัน)</label>
                        <input 
                            type="number" 
                            value={creditDays}
                            onChange={(e) => setCreditDays(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="0"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* จำนวนที่ค้างชำระ */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">จำนวนที่ค้างชำระ</label>
                        <input 
                            type="number" 
                            value={outstandingAmount}
                            onChange={(e) => setOutstandingAmount(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="0.00"
                        />
                    </div>

                    {/* งานอดิเรก */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">งานอดิเรก</label>
                        <input 
                            type="text" 
                            value={hobby}
                            onChange={(e) => setHobby(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="ระบุงานอดิเรก..."
                        />
                    </div>

                    {/* วันขายล่าสุด */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">วันขายล่าสุด</label>
                        <input 
                            type="date" 
                            value={lastSaleDate}
                            onChange={(e) => setLastSaleDate(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* วงเงินเครดิต */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">วงเงินเครดิต</label>
                        <input 
                            type="number" 
                            value={creditLimit}
                            onChange={(e) => setCreditLimit(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="0.00"
                        />
                    </div>

                    {/* วงเงินคงเหลือ */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-semibold text-slate-700">วงเงินคงเหลือ</label>
                        <input 
                            type="number" 
                            value={creditBalance}
                            onChange={(e) => setCreditBalance(e.target.value)}
                            className="w-full h-10 px-3 border border-slate-200 rounded-xl text-sm font-medium bg-slate-50 outline-none focus:bg-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all"
                            placeholder="0.00"
                        />
                    </div>

                    {/* Mail จดหมาย ? */}
                    <div className="flex items-center gap-2 h-10 mt-7">
                        <input 
                            type="checkbox" 
                            id="mailLetter"
                            checked={mailLetter}
                            onChange={(e) => setMailLetter(e.target.checked)}
                            className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500 focus:ring-2 cursor-pointer"
                        />
                        <label htmlFor="mailLetter" className="text-sm font-semibold text-slate-700 cursor-pointer">Mail จดหมาย ?</label>
                    </div>
                </div>
            </div>

            <NotifySave
                editingId={editingId}
                onCancel={onCancel}
                onSubmit={onSubmit}
                formData={formData}
                disabled={Boolean(saving)}
                ConfirmModalComponent={CustomerProfileConfirmModal}
                onBeforeSubmit={() => ({
                    __type: "customerProfilePreview",
                    entityTab,
                    form: formData,
                    addresses: previewAddresses,
                    showSalesLevel,
                    salesInfo: {
                        saleLevel,
                        status,
                        limitCheck,
                        salesZone,
                        discountPercent,
                        creditDays,
                        outstandingAmount,
                        hobby,
                        lastSaleDate,
                        creditLimit,
                        creditBalance,
                        mailLetter,
                    },
                })}
            />
        </div>
    );
};

export default CustomerSalesInfoTab;
