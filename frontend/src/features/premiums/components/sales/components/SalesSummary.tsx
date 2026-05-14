/**
 * คอมโพเนนต์สรุปยอดขาย (Sales Summary)
 * ทำหน้าที่แสดงสรุปยอดเงินรวมและตัวเลือกการชำระเงินของรายการขาย
 */
import React from 'react';
import { TbReceipt, TbUser } from 'react-icons/tb';
import { SaleItem } from '../mockData';

interface SalesSummaryProps {
    headerForm: any;
    setHeaderForm: (val: any) => void;
    cart: SaleItem[];
    onCustomerSearch: () => void;
}

const SalesSummary: React.FC<SalesSummaryProps> = ({
    headerForm,
    setHeaderForm,
    cart,
    onCustomerSearch
}) => {
    const totalBeforeVat = cart.reduce((sum, item) => sum + item.total, 0);
    const totalWithVat = totalBeforeVat * (1 + headerForm.vatRate / 100);

    return (
        <div className="bg-[#fffbf2] border border-orange-200 shadow-xl shadow-orange-100/50 rounded-[32px] p-10 flex flex-col space-y-10 relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-6 text-orange-200/40 pointer-events-none">
                <TbReceipt size={100} />
            </div>

            <div className="space-y-2 pb-6 border-b border-orange-200/60 relative z-10">
                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">เลขที่ใบกำกับ/ใบเสร็จ</p>
                <p className="text-3xl font-bold text-orange-600 tracking-tight leading-none mb-4">{headerForm.invoiceNo}</p>
                
                <div className="pt-4 border-t border-orange-200/30">
                    <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider">ยอดรวมสุทธิ (Inc. VAT)</p>
                    <p className="text-2xl font-black text-slate-800 tracking-tight">
                        ฿{totalWithVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                </div>
            </div>
            
            <div className="space-y-4 relative z-10">
                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                    <TbUser size={14} /> ประเภทการชำระ
                </p>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-orange-100/60 rounded-2xl border border-orange-200/60">
                    <button 
                        type="button"
                        onClick={() => setHeaderForm({...headerForm, paymentMethod: 'cash'})}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'cash' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                    >
                        เงินสด
                    </button>
                    <button 
                        type="button"
                        onClick={() => setHeaderForm({...headerForm, paymentMethod: 'credit'})}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'credit' ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-orange-400 hover:text-orange-600'}`}
                    >
                        เครดิต
                    </button>
                </div>
            </div>

            <button 
                type="button"
                onClick={onCustomerSearch}
                className="w-full py-4 bg-orange-50 text-orange-600 border border-orange-200 rounded-2xl text-sm font-bold hover:bg-orange-100 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10"
            >
                <TbUser size={20} /> ค้นหา / ดึงประวัติลูกค้า
            </button>
        </div>
    );
};

export default SalesSummary;
