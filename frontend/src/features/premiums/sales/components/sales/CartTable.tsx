import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์ตารางตะกร้าสินค้า (Cart Table)
 * ทำหน้าที่แสดงรายการสินค้าที่เลือกไว้เพื่อเตรียมบันทึกการขาย
 */
import React from 'react';
import { TbLayoutGrid, TbTrash } from 'react-icons/tb';
import { SaleItem } from '../../types';

import { BodyText } from '@/features/premiums/components';


interface CartTableProps {
    cart: SaleItem[];
    onRemove: (id: string) => void;
}

const CartTable: React.FC<CartTableProps> = ({ cart, onRemove }) => {
    return (
        <div className="overflow-hidden flex flex-col min-h-[500px]">
            <div className="px-10 py-8 bg-[#0A0A0A] border-b-2 border-primary-500 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/10 rounded-xl text-primary-400">
                        <TbLayoutGrid size={24} />
                    </div>
                    <div>
                        <SectionTitle as="h3" className="text-xl font-bold text-white uppercase tracking-tight">รายการสินค้าในตะกร้า</SectionTitle>
                        <BodyText className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Itemized Sales List</BodyText>
                    </div>
                </div>
                <span className="bg-primary-600 text-primary-text px-5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider">{cart.length} รายการ</span>
            </div>
            <div className="flex-1 overflow-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-[10px] font-bold uppercase tracking-wider border-b border-gray-200 sticky top-0 z-10">
                        <tr>
                            <th className="px-10 py-5">ลำดับ</th>
                            <th className="px-6 py-5">รหัสสินค้า</th>
                            <th className="px-6 py-5">รายการสินค้า</th>
                            <th className="px-6 py-5 text-right">จำนวน</th>
                            <th className="px-6 py-5 text-right">หน่วยละ</th>
                            <th className="px-6 py-5 text-right">ส่วนลด</th>
                            <th className="px-6 py-5 text-right">จำนวนเงิน</th>
                            <th className="px-6 py-5 text-center">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-sm font-bold">
                        {cart.map((item, idx) => (
                            <tr key={item.id} className="hover:bg-primary-50/20 transition-all group">
                                <td className="px-10 py-5 text-center font-bold text-slate-300">{idx + 1}</td>
                                <td className="px-6 py-5 font-bold text-primary-600">{item.code}</td>
                                <td className="px-6 py-5 font-bold text-slate-700">{item.name}</td>
                                <td className="px-6 py-5 text-right font-bold text-slate-900 bg-slate-50/30">{item.qty}</td>
                                <td className="px-6 py-5 text-right font-bold text-slate-600">{item.price.toLocaleString()}</td>
                                <td className="px-6 py-5 text-right text-rose-500 font-bold">0.00</td>
                                <td className="px-6 py-5 text-right font-bold text-slate-900 bg-primary-50/10">{item.total.toLocaleString()}</td>
                                <td className="px-6 py-5 text-center">
                                    <button onClick={() => onRemove(item.id)} className="p-2.5 bg-white border border-slate-100 text-slate-300 hover:text-rose-500 hover:border-rose-100 rounded-xl transition-all shadow-sm">
                                        <TbTrash size={18} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {cart.length === 0 && (
                            <tr>
                                <td colSpan={8} className="py-32 text-center">
                                    <div className="flex flex-col items-center gap-4 text-slate-200">
                                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100">
                                            <TbLayoutGrid size={40} className="opacity-20" />
                                        </div>
                                        <BodyText className="text-sm font-medium uppercase tracking-[0.2em] italic text-slate-300">ยังไม่มีรายการสินค้าในตะกร้า</BodyText>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CartTable;
