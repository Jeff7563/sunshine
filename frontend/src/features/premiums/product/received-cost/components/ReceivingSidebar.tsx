import React from 'react';
import { TbFileText, TbCreditCard, TbPercentage, TbInfoCircle } from 'react-icons/tb';

interface ReceivingSidebarProps {
    paymentType: string;
    setPaymentType: (val: string) => void;
    vatType: string;
    setVatType: (val: string) => void;
}

const ReceivingSidebar: React.FC<ReceivingSidebarProps> = ({
    paymentType,
    setPaymentType,
    vatType,
    setVatType
}) => {
    return (
        <div className="bg-gradient-to-br from-primary-50/50 to-white rounded-[2.5rem] border border-primary-100 shadow-sm p-8 space-y-8 relative overflow-hidden">
            {/* Doc No display */}
            <div className="flex flex-col gap-2 relative z-10">
                <span className="text-xs font-black text-primary-400 uppercase tracking-[0.2em]">เลขที่เอกสารรับ</span>
                <div className="bg-white rounded-2xl border border-gray-100 p-6 flex flex-col gap-4 shadow-inner relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <TbFileText size={80} />
                    </div>
                    <span className="text-3xl font-black text-gray-900 tracking-tighter">--</span>
                </div>
            </div>

            {/* Payment Type Toggle */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbCreditCard size={18} className="text-primary-500" />
                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">ประเภทการชำระ</span>
                </div>
                <div className="bg-primary-50/50 p-1 rounded-2xl flex gap-1 border border-primary-100">
                    <button 
                        onClick={() => setPaymentType('cash')}
                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${paymentType === 'cash' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200' : 'text-primary-600 hover:bg-primary-100'}`}
                    >
                        เงินสด
                    </button>
                    <button 
                        onClick={() => setPaymentType('credit')}
                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${paymentType === 'credit' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200' : 'text-primary-600 hover:bg-primary-100'}`}
                    >
                        เครดิต
                    </button>
                </div>
            </div>

            {/* VAT Type Toggle */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbPercentage size={18} className="text-primary-500" />
                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">ป้อนจำนวนเงินแบบ</span>
                </div>
                <div className="bg-primary-50/50 p-1 rounded-2xl flex gap-1 border border-primary-100">
                    <button 
                        onClick={() => setVatType('include')}
                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${vatType === 'include' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200' : 'text-primary-600 hover:bg-primary-100'}`}
                    >
                        รวม VAT
                    </button>
                    <button 
                        onClick={() => setVatType('exclude')}
                        className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${vatType === 'exclude' ? 'bg-primary-500 text-white shadow-lg shadow-primary-200' : 'text-primary-600 hover:bg-primary-100'}`}
                    >
                        แยก VAT
                    </button>
                </div>
            </div>

            {/* Remarks */}
            <div className="space-y-4 relative z-10">
                <div className="flex items-center gap-2">
                    <TbInfoCircle size={18} className="text-primary-500" />
                    <span className="text-sm font-black text-gray-400 uppercase tracking-widest">หมายเหตุเพิ่มเติม</span>
                </div>
                <textarea 
                    className="w-full p-6 bg-white border border-gray-100 rounded-[2rem] text-base font-normal text-gray-700 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-500/5 transition-all min-h-[150px] shadow-sm"
                    placeholder="ระบุข้อความ..."
                />
            </div>
        </div>
    );
};

export default ReceivingSidebar;
