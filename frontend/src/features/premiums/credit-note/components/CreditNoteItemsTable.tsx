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
        <div className="w-full space-y-6 animate-in fade-in duration-700">
            {items.length > 0 && (() => {
                const totalQty = items.reduce((sum, item) => sum + Number(item.returnQty || 0), 0);
                const totalBeforeDiscount = items.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
                const productValue = totalBeforeDiscount - specialDiscount;
                
                let calculatedVat = 0;
                let calculatedTotal = productValue;
                
                if (vatType === 'inc') {
                    const base = productValue * 100 / (100 + vatRate);
                    calculatedVat = productValue - base;
                    calculatedTotal = productValue;
                } else {
                    calculatedVat = productValue * vatRate / 100;
                    calculatedTotal = productValue + calculatedVat;
                }

                return (
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                        <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                                <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                            </div>
                            <div className="w-px h-10 bg-slate-200 hidden lg:block"></div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                                <span className="text-lg font-bold text-slate-700">฿{totalBeforeDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex flex-col w-40">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดพิเศษ (บาท)</span>
                                <input
                                    type="number"
                                    value={specialDiscount}
                                    onChange={(e) => onSpecialDiscountChange(Number(e.target.value))}
                                    className="w-full h-[38px] px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-rose-500 outline-none focus:bg-white focus:border-primary-500 transition-all text-right shadow-sm"
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">มูลค่าสินค้า</span>
                                <span className="text-lg font-bold text-slate-700">฿{productValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">VAT ({vatRate}%)</span>
                                <span className="text-lg font-bold text-slate-700">฿{calculatedVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="w-px h-10 bg-slate-200 hidden xl:block"></div>
                            <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                                <span className="text-2xl font-black text-primary-600">฿{calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>
                );
            })()}

            <DashboardMainTable
                title="รายการรับคืนสินค้า"
                subtitle="CREDIT NOTE ITEMS"
                icon={TbLayoutGrid}
                data={items}
                emptyMessage="ยังไม่มีรายการสินค้าในใบรับคืน กรุณาเพิ่มรายการสินค้า"
                isWhiteHeader={true}
                columns={[
                    {
                        header: 'ลำดับ',
                        render: (_item: any, index: number) => (
                            <span className="text-slate-400">{index + 1}</span>
                        ),
                        width: '50px',
                        align: 'center'
                    },
                    {
                        header: 'รหัสสินค้า / ชื่อสินค้า',
                        render: (item: CreditNoteItem) => (
                            <div>
                                <div className="text-primary-600 font-bold hover:underline cursor-pointer">{item.itemCode}</div>
                                <div className="text-slate-500 text-xs">{item.itemName}</div>
                            </div>
                        ),
                        width: 'minmax(200px, 1fr)'
                    },
                    {
                        header: 'จำนวนคืน',
                        render: (item: CreditNoteItem) => <span className="font-black text-slate-900 text-right">{item.returnQty.toLocaleString()}</span>,
                        align: 'right',
                        width: '100px'
                    },
                    {
                        header: 'จำนวนตาม Inv.',
                        render: (item: CreditNoteItem) => <span className="text-slate-500 text-right">{item.invoiceQty.toLocaleString()}</span>,
                        align: 'right',
                        width: '110px'
                    },
                    {
                        header: 'ราคา/หน่วย',
                        render: (item: CreditNoteItem) => <span className="text-slate-500 text-right">฿{item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                        align: 'right',
                        width: '110px'
                    },
                    {
                        header: 'รวมยอดคืน',
                        render: (item: CreditNoteItem) => <span className="font-black text-primary-600 text-right">฿{item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                        align: 'right',
                        width: '120px'
                    },
                    {
                        header: 'จัดการ',
                        render: (item: CreditNoteItem) => (
                            <div className="flex items-center justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onEditItem(item); }}
                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm active:scale-90"
                                    aria-label="แก้ไขรายการ"
                                >
                                    <TbEdit size={16} aria-hidden />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => { e.stopPropagation(); onRemoveItem(item.id); }}
                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                    aria-label="ลบรายการ"
                                >
                                    <TbTrash size={16} aria-hidden />
                                </button>
                            </div>
                        ),
                        align: 'center',
                        width: '90px'
                    }
                ]}
                headerActions={
                    <button
                        type="button"
                        onClick={onAddItem}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl text-xs font-bold hover:bg-primary-700 transition-all shadow-sm active:scale-95"
                    >
                        <TbPlus size={16} /> เพิ่มรายการ
                    </button>
                }
            />
        </div>
    );
};

export default CreditNoteItemsTable;
