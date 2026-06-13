/**
 * คอมโพเนนต์สรุปยอดขาย (Sales Summary)
 * ทำหน้าที่แสดงสรุปยอดเงินรวมและตัวเลือกการชำระเงินของรายการขาย
 */
import React from 'react';
import { TbReceipt, TbUser } from 'react-icons/tb';
import { SaleItem } from '../../types';

import { BodyText } from '@/features/premiums/components';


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
        <div className="bg-white p-8 flex flex-col space-y-8 relative overflow-hidden text-left">
            <div className="absolute top-0 right-0 p-6 text-slate-100 pointer-events-none">
                <TbReceipt size={100} />
            </div>

            <div className="space-y-2 pb-6 border-b border-slate-200/80 relative z-10">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">เลขที่ใบกำกับ/ใบเสร็จ</BodyText>
                <BodyText className="text-3xl font-medium text-primary-600 tracking-tight leading-none mb-4">{headerForm.invoiceNo}</BodyText>

                <div className="pt-4 border-t border-slate-200/80">
                    <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">ยอดรวมสุทธิ (Inc. VAT)</BodyText>
                    <BodyText className="text-2xl font-medium text-slate-800 tracking-tight">
                        ฿{totalWithVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </BodyText>
                </div>
            </div>

            <div className="space-y-4 relative z-10">
                <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <TbUser size={14} /> ประเภทการชำระ
                </BodyText>
                <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-200">
                    <button
                        type="button"
                        onClick={() => setHeaderForm({ ...headerForm, paymentMethod: 'cash' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'cash' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        เงินสด
                    </button>
                    <button
                        type="button"
                        onClick={() => setHeaderForm({ ...headerForm, paymentMethod: 'credit' })}
                        className={`py-3 rounded-xl text-xs font-bold transition-all ${headerForm.paymentMethod === 'credit' ? 'bg-primary-500 text-white shadow-md shadow-primary-200/60' : 'text-slate-500 hover:text-primary-600'}`}
                    >
                        เครดิต
                    </button>
                </div>
            </div>

            <button
                type="button"
                onClick={onCustomerSearch}
                className="w-full py-4 bg-primary-500 text-white border border-primary-500 rounded-2xl text-sm font-bold hover:bg-black hover:border-black transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10"
            >
                <TbUser size={20} /> ค้นหา / ดึงประวัติลูกค้า
            </button>
        </div>
    );
};

export default SalesSummary;
