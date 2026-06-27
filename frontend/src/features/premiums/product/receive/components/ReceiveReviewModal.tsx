import React from 'react';
import { TbX, TbCheck, TbTruckDelivery, TbFileText } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/features/premiums/components';

interface ReviewModalProps {
    show: boolean;
    onClose: () => void;
    onConfirm: () => void;
    form: any;
    items: any[];
}

export const ReceiveReviewModal: React.FC<ReviewModalProps> = ({ show, onClose, onConfirm, form, items }) => {
    if (!show) return null;

    const totalQty = items.reduce((sum, it) => sum + Number(it.qty || 0), 0);
    const totalPrice = items.reduce((sum, it) => sum + Number(it.totalPrice || 0), 0);

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
                <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <SectionTitle as="h3" className="text-xl font-bold text-slate-800 flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl border border-slate-200 flex items-center justify-center text-primary-500 shadow-sm">
                            <TbTruckDelivery size={24} />
                        </div>
                        ตรวจสอบข้อมูลก่อนบันทึก
                    </SectionTitle>
                    <button type="button" onClick={onClose} className="p-3 text-slate-400 hover:text-slate-600 transition-colors bg-white rounded-xl shadow-sm border border-slate-100">
                        <TbX size={20} />
                    </button>
                </div>

                <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
                    <div className="grid grid-cols-2 gap-8">
                        <div>
                            <SectionTitle className="text-sm text-slate-500 mb-4 uppercase tracking-wider">ข้อมูลเอกสาร</SectionTitle>
                            <div className="space-y-3">
                                <div className="flex justify-between border-b border-slate-50 py-2">
                                    <BodyText className="text-slate-400 font-medium">เลขที่เอกสาร:</BodyText>
                                    <BodyText className="font-medium text-slate-800">{form.receiveNo}</BodyText>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 py-2">
                                    <BodyText className="text-slate-400 font-medium">วันที่รับ:</BodyText>
                                    <BodyText className="font-medium text-slate-800">{form.receiveDate}</BodyText>
                                </div>
                                <div className="flex justify-between border-b border-slate-50 py-2">
                                    <BodyText className="text-slate-400 font-medium">ผู้จำหน่าย:</BodyText>
                                    <BodyText className="font-medium text-slate-800">{form.supplierName}</BodyText>
                                </div>
                            </div>
                        </div>
                        <div>
                            <SectionTitle className="text-sm text-slate-500 mb-4 uppercase tracking-wider">สรุปรายการสินค้า</SectionTitle>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                                <div className="flex justify-between">
                                    <BodyText className="text-slate-500 font-medium">จำนวนรายการ:</BodyText>
                                    <BodyText className="font-medium text-slate-900">{items.length} รายการ</BodyText>
                                </div>
                                <div className="flex justify-between">
                                    <BodyText className="text-slate-500 font-medium">รวมจำนวน:</BodyText>
                                    <BodyText className="font-medium text-slate-900">{totalQty.toLocaleString()} ชิ้น</BodyText>
                                </div>
                                <div className="flex justify-between pt-4 border-t border-slate-200">
                                    <BodyText className="text-slate-500 font-medium">มูลค่ารวม:</BodyText>
                                    <BodyText className="font-medium text-primary-600 text-lg">฿{totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</BodyText>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <SectionTitle className="text-sm text-slate-500 mb-4 uppercase tracking-wider">รายการสินค้า ({items.length})</SectionTitle>
                        <div className="border border-slate-100 rounded-2xl overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] tracking-widest">
                                    <tr>
                                        <th className="px-6 py-4">รหัสสินค้า</th>
                                        <th className="px-6 py-4">ชื่อสินค้า</th>
                                        <th className="px-6 py-4 text-right">จำนวน</th>
                                        <th className="px-6 py-4 text-right">รวมเงิน</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item, idx) => (
                                        <tr key={idx} className="border-t border-slate-50">
                                            <td className="px-6 py-3 font-bold text-primary-600">{item.productCode}</td>
                                            <td className="px-6 py-3 font-semibold text-slate-700">{item.productName}</td>
                                            <td className="px-6 py-3 text-right font-bold">{item.qty.toLocaleString()}</td>
                                            <td className="px-6 py-3 text-right font-bold">฿{item.totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="px-10 py-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                    <button type="button" onClick={onClose} className="px-10 py-4 text-sm font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest">แก้ไขข้อมูล</button>
                    <button type="button" onClick={onConfirm} className="px-12 py-4 bg-primary-600 text-primary-text rounded-3xl text-sm font-bold hover:bg-primary-700 transition-all shadow-xl shadow-primary-100 active:scale-95 flex items-center gap-2">
                        <TbCheck size={18} /> ยืนยันและบันทึก
                    </button>
                </div>
            </div>
        </div>
    );
};