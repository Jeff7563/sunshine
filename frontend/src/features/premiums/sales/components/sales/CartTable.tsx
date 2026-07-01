import React from 'react';
import { TbFileText, TbTrash } from 'react-icons/tb';
import { SaleItem } from '@/regionAPI/pr/pageHooks/sales/types';
import { DashboardMainTable } from '@/features/premiums/components';

interface CartTableProps {
    cart: SaleItem[];
    onRemove: (id: string) => void;
    vatType?: string;
    vatRate?: number;
}

const CartTable: React.FC<CartTableProps> = ({ cart, onRemove, vatType = 'exclude', vatRate = 7 }) => {
    const totalQty = cart.reduce((sum, it) => sum + Number(it.qty || 0), 0);
    const totalBeforeDiscount = cart.reduce((sum, it) => sum + (Number(it.qty || 0) * Number(it.price || 0)), 0);
    const totalDiscount = 0; // standard 0.00 parts discount
    const netBalance = totalBeforeDiscount - totalDiscount;

    let goodsValue = netBalance;
    let vatAmount = 0;
    let totalPriceWithTax = netBalance;

    if (vatType === 'include') {
        goodsValue = netBalance * 100 / (100 + vatRate);
        vatAmount = netBalance - goodsValue;
        totalPriceWithTax = netBalance;
    } else if (vatType === 'exclude') {
        vatAmount = netBalance * vatRate / 100;
        totalPriceWithTax = netBalance + vatAmount;
        goodsValue = netBalance;
    }

    return (
        <div className="w-full space-y-6 text-left">
            {cart.length > 0 && (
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
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                            <span className="text-lg font-bold text-rose-500">-฿{totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดคงเหลือ</span>
                            <span className="text-lg font-bold text-slate-700">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">มูลค่าสินค้า</span>
                            <span className="text-lg font-bold text-slate-700">฿{goodsValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">VAT ({vatRate}%)</span>
                            <span className="text-lg font-bold text-slate-700">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden xl:block"></div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                            <span className="text-2xl font-black text-primary-600">฿{totalPriceWithTax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="รายการสินค้าในตะกร้า"
                subtitle="ITEMIZED SALES LIST"
                icon={TbFileText}
                data={cart}
                emptyMessage="ยังไม่มีรายการสินค้าในตะกร้า"
                isWhiteHeader={true}
                columns={[
                    {
                        header: 'ลำดับ',
                        render: (_item: any, index: number) => (
                            <span className="text-slate-400 font-bold">{index + 1}</span>
                        ),
                        width: '80px',
                        align: 'center'
                    },
                    {
                        header: 'รหัสสินค้า',
                        key: 'code',
                        className: 'text-primary-600 font-bold group-hover:underline',
                        width: '150px'
                    },
                    {
                        header: 'รายการสินค้า',
                        key: 'name',
                        className: 'font-bold text-slate-700'
                    },
                    {
                        header: 'จำนวน',
                        key: 'qty',
                        align: 'right',
                        className: 'font-bold text-slate-900 bg-slate-50/30',
                        width: '100px'
                    },
                    {
                        header: 'หน่วยละ',
                        render: (item: any) => <span className="font-bold text-slate-600">฿{item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                        align: 'right',
                        width: '120px'
                    },
                    {
                        header: 'ส่วนลด',
                        render: () => <span className="text-rose-500 font-bold">0.00</span>,
                        align: 'right',
                        width: '100px'
                    },
                    {
                        header: 'จำนวนเงิน',
                        render: (item: any) => <span className="font-bold text-slate-900 bg-primary-50/10">฿{item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>,
                        align: 'right',
                        width: '140px'
                    },
                    {
                        header: 'จัดการ',
                        render: (item: any) => (
                            <button 
                                onClick={() => onRemove(item.id)} 
                                className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-slate-100 flex items-center justify-center mx-auto"
                            >
                                <TbTrash size={16} />
                            </button>
                        ),
                        align: 'center',
                        width: '100px'
                    }
                ]}
            />
        </div>
    );
};

export default CartTable;
