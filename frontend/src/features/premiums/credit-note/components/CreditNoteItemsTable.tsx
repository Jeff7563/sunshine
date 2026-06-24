import React from 'react';
import { TbEdit, TbArrowRight, TbTrash, TbLayoutGrid, TbPlus } from 'react-icons/tb';
import { DashboardMainTable, SectionTitle, BodyText } from '@/features/premiums/components';

export interface CreditNoteItem {
    id: string;
    itemCode: string;
    itemName: string;
    returnQty: number;
    invoiceQty: number;
    unitPrice: number;
    totalAmount: number;
}

interface CreditNoteItemsTableProps {
    items: CreditNoteItem[];
    specialDiscount: number;
    onSpecialDiscountChange: (val: number) => void;
    onAddItem: () => void;
    onEditItem: (item: CreditNoteItem) => void;
    onRemoveItem: (id: string) => void;
    vatRate: number;
    vatType: 'inc' | 'ex';
}

const CreditNoteItemsTable: React.FC<CreditNoteItemsTableProps> = ({
    items,
    specialDiscount,
    onSpecialDiscountChange,
    onAddItem,
    onEditItem,
    onRemoveItem,
    vatRate,
    vatType
}) => {
    // Calculations
    const productValue = items.reduce((sum, item) => sum + item.totalAmount, 0) - specialDiscount;
    const vatAmount = vatType === 'ex' 
        ? productValue * (vatRate / 100) 
        : productValue - (productValue / (1 + vatRate / 100));
    const grandTotal = vatType === 'ex' ? productValue + vatAmount : productValue;

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="flex items-center justify-between mb-8 pb-6 border-b border-slate-50">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                            <TbLayoutGrid size={28} />
                        </div>
                        <div>
                            <SectionTitle className="text-xl font-bold text-slate-800 tracking-tight">รายการสินค้า</SectionTitle>
                            <BodyText className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 italic">Credit Note Items List</BodyText>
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
                    title="รายการรับคืนสินค้า"
                    icon={TbLayoutGrid}
                    isWhiteHeader
                    data={items}
                    emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                    columns={[
                        {
                            header: 'รหัสสินค้า / ชื่อสินค้า',
                            render: (item: CreditNoteItem) => (
                                <div>
                                    <div className="text-primary-600 font-black text-sm">{item.itemCode}</div>
                                    <div className="text-slate-400 text-xs font-semibold">{item.itemName}</div>
                                </div>
                            ),
                            width: '300px'
                        },
                        {
                            header: 'จำนวนคืน',
                            render: (item: CreditNoteItem) => <span className="font-black text-slate-900">{item.returnQty.toLocaleString()}</span>,
                            align: 'right'
                        },
                        {
                            header: 'จำนวนตาม Inv.',
                            render: (item: CreditNoteItem) => <span className="text-slate-400 font-bold">{item.invoiceQty.toLocaleString()}</span>,
                            align: 'right'
                        },
                        {
                            header: 'ราคา/หน่วย',
                            render: (item: CreditNoteItem) => <span className="text-slate-400 font-semibold">{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                            align: 'right'
                        },
                        {
                            header: 'รวมยอดคืน',
                            render: (item: CreditNoteItem) => <span className="font-bold text-primary-600">{item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                            align: 'right'
                        },
                        {
                            header: 'จัดการ',
                            render: (item: CreditNoteItem) => (
                                <div className="flex items-center justify-center gap-1">
                                    <button 
                                        onClick={() => onEditItem(item)}
                                        className="p-2 text-slate-300 hover:text-primary-500 transition-all rounded-lg"
                                        title="แก้ไข"
                                    >
                                        <TbEdit size={18} />
                                    </button>
                                    <button 
                                        className="p-2 text-slate-300 hover:text-blue-500 transition-all rounded-lg"
                                        title="ถัดไป"
                                    >
                                        <TbArrowRight size={18} />
                                    </button>
                                    <button 
                                        onClick={() => onRemoveItem(item.id)}
                                        className="p-2 text-slate-300 hover:text-rose-500 transition-all rounded-lg"
                                        title="ลบ"
                                    >
                                        <TbTrash size={18} />
                                    </button>
                                </div>
                            ),
                            align: 'center',
                            width: '120px'
                        }
                    ]}
                />

                {/* Summary Section */}
                <div className="mt-10 pt-10 border-t border-slate-100 flex flex-col md:flex-row gap-10 justify-between items-start">
                    <div className="w-full md:w-80 space-y-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">ส่วนลดพิเศษ (บาท)</label>
                        <div className="relative group">
                            <input
                                type="number"
                                value={specialDiscount}
                                onChange={(e) => onSpecialDiscountChange(Number(e.target.value))}
                                className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-xl font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                placeholder="0.00"
                            />
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold">THB</div>
                        </div>
                    </div>

                    <div className="flex-1 w-full max-w-2xl bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 rounded-full blur-[100px] opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20" />
                        
                        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">มูลค่าสินค้า</span>
                                <span className="text-xl font-bold">฿{productValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-white/5">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม ({vatRate}%)</span>
                                <span className="text-xl font-bold text-primary-400">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="md:col-span-2 pt-6 flex justify-between items-end">
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-[0.2em]">รวมทั้งสิ้น</span>
                                    <BodyText className="text-5xl font-bold tracking-tighter leading-none text-white">
                                        {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </BodyText>
                                </div>
                                <span className="text-lg font-bold text-slate-500 uppercase tracking-widest mb-1">THB</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreditNoteItemsTable;
