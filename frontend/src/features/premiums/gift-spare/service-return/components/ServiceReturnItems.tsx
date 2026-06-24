import React from 'react';
import { TbAlertTriangle, TbLayoutGrid, TbPlus, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SectionTitle, BodyText } from '@/features/premiums/components';
import { ServiceReturnItem } from '../constants';

interface ServiceReturnItemsProps {
    items: ServiceReturnItem[];
    onAddItem: () => void;
    onRemoveItem: (id: string) => void;
}

const ServiceReturnItems: React.FC<ServiceReturnItemsProps> = ({
    items,
    onAddItem,
    onRemoveItem
}) => {
    // Calculations for summary
    const totalReturnQty = items.reduce((sum, it) => sum + it.returnQty, 0);
    const productValue = items.reduce((sum, it) => sum + (it.returnQty * it.unitPrice), 0);
    const discountAmount = items.reduce((sum, it) => sum + (it.returnQty * it.unitPrice * (it.discountPercent / 100)), 0);
    const totalBeforeVat = productValue - discountAmount;
    const vatAmount = totalBeforeVat * 0.07;
    const grandTotal = totalBeforeVat + vatAmount;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Warning Banner */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-4 shadow-sm">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 shrink-0">
                    <TbAlertTriangle size={24} />
                </div>
                <p className="text-sm font-bold text-amber-800">
                    ข้อควรระวัง : ห้ามบันทึกรหัสสินค้าซ้ำในเอกสารใบเดียวกัน
                </p>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                            <TbLayoutGrid size={28} />
                        </div>
                        <div>
                            <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">รายการคืนสินค้า</SectionTitle>
                            <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 italic">Itemized Service Return List</BodyText>
                        </div>
                    </div>
                    <button
                        onClick={onAddItem}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-primary-text rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 active:scale-95"
                    >
                        <TbPlus size={18} /> เพิ่มรายการ
                    </button>
                </div>

                <DashboardMainTable
                    title="รายการรับคืนจากศูนย์"
                    icon={TbLayoutGrid}
                    isWhiteHeader
                    data={items}
                    emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                    columns={[
                        {
                            header: 'รหัสสินค้า / ชื่อสินค้า',
                            render: (item: ServiceReturnItem) => (
                                <div>
                                    <div className="text-primary-600 font-black text-sm">{item.code}</div>
                                    <div className="text-slate-400 text-xs font-semibold">{item.name}</div>
                                </div>
                            ),
                            width: '300px'
                        },
                        {
                            header: 'ยอดเบิก',
                            render: (item: ServiceReturnItem) => <span className="font-bold text-slate-500">{item.reqQty.toLocaleString()}</span>,
                            align: 'right'
                        },
                        {
                            header: 'ยอดคืน',
                            render: (item: ServiceReturnItem) => <span className="font-black text-slate-900">{item.returnQty.toLocaleString()}</span>,
                            align: 'right'
                        },
                        {
                            header: 'Net',
                            render: (item: ServiceReturnItem) => <span className="text-slate-400 font-bold">{item.net.toLocaleString()}</span>,
                            align: 'center'
                        },
                        {
                            header: 'ราคา/หน่วย',
                            render: (item: ServiceReturnItem) => <span className="text-slate-500 font-bold">฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                            align: 'right'
                        },
                        {
                            header: '% ส่วนลด',
                            render: (item: ServiceReturnItem) => <span className="text-rose-500 font-bold">{item.discountPercent}%</span>,
                            align: 'right'
                        },
                        {
                            header: 'ราคาสุทธิ',
                            render: (item: ServiceReturnItem) => <span className="text-slate-700 font-bold">฿{item.netPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                            align: 'right'
                        },
                        {
                            header: 'รวมเงิน',
                            render: (item: ServiceReturnItem) => <span className="font-black text-primary-600">฿{item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                            align: 'right'
                        },
                        {
                            header: 'จัดการ',
                            render: (item: ServiceReturnItem) => (
                                <button 
                                    onClick={() => onRemoveItem(item.id)}
                                    className="p-2 text-slate-300 hover:text-rose-500 transition-all rounded-lg"
                                    title="ลบรายการ"
                                >
                                    <TbTrash size={18} />
                                </button>
                            ),
                            align: 'center',
                            width: '80px'
                        }
                    ]}
                />

                {/* Summary Section */}
                <div className="mt-10 pt-10 border-t border-slate-100 flex justify-end">
                    <div className="w-full max-w-2xl bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20" />
                        
                        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">มูลค่าสินค้า</span>
                                <span className="text-xl font-black">฿{productValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม</span>
                                <span className="text-xl font-black text-primary-400">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                                <span className="text-xl font-black">฿{productValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ส่วนลด</span>
                                <span className="text-xl font-black text-rose-400">฿{discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">คงเหลือ</span>
                                <span className="text-xl font-black">฿{totalBeforeVat.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="md:col-span-2 pt-6 flex justify-between items-end">
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-black text-emerald-400 uppercase tracking-[0.2em]">ราคารวมภาษี</span>
                                    <BodyText className="text-5xl font-black tracking-tighter leading-none">
                                        {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </BodyText>
                                </div>
                                <span className="text-lg font-black text-slate-500 uppercase tracking-widest mb-1">THB</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceReturnItems;
