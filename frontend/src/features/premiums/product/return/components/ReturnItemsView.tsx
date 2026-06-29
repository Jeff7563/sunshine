/**
 * รายการสินค้าคืน — DashboardMainTable
 */
import React from 'react';
import { TbFileText, TbPlus } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';

export interface ReturnLineItem {
    id: number;
    itemCode: string;
    itemName: string;
    returnQty: number;
    unitPrice: number;
    amount: number;
    condition: string;
}

interface ReturnItemsViewProps {
    items: ReturnLineItem[];
    onAddItem: () => void;
    readOnly?: boolean;
}

const ReturnItemsView: React.FC<ReturnItemsViewProps> = ({ items, onAddItem, readOnly = false }) => {
    const totalAmount = items.reduce((s, it) => s + it.amount, 0);
    const totalQty = items.reduce((s, it) => s + it.returnQty, 0);

    return (
        <div className="w-full flex flex-col flex-1 min-h-0">
        <DashboardMainTable
            title="รายการเบ็ดเตล็ด"
            subtitle="MISCELLANEOUS ITEMS & CHARGES"
            icon={TbFileText}
            data={items}
            emptyMessage="ยังไม่มีรายการ กรุณาเพิ่มรายการ"
            columns={[
                {
                    header: 'ลำดับ',
                    render: (_item, index) => <span className="text-slate-400">{index + 1}</span>,
                    width: '70px',
                    align: 'center',
                },
                {
                    header: 'รหัส / รายการ',
                    render: (item: ReturnLineItem) => (
                        <div>
                            <div className="text-primary-600 font-bold text-sm">{item.itemCode}</div>
                            <div className="text-xs text-slate-400 font-semibold mt-0.5">{item.itemName}</div>
                        </div>
                    ),
                },
                {
                    header: 'จำนวน',
                    render: (item: ReturnLineItem) => (
                        <span className="font-bold text-slate-900">{item.returnQty}</span>
                    ),
                    align: 'center',
                    width: '100px',
                },
                {
                    header: 'รายละเอียด',
                    key: 'condition',
                    width: '140px',
                },
                {
                    header: 'ราคา/หน่วย',
                    render: (item: ReturnLineItem) => (
                        <span className="text-slate-500">฿{item.unitPrice.toLocaleString()}</span>
                    ),
                    align: 'right',
                    width: '120px',
                },
                {
                    header: 'มูลค่า',
                    render: (item: ReturnLineItem) => (
                        <span className="font-bold text-primary-600">฿{item.amount.toLocaleString()}</span>
                    ),
                    align: 'right',
                    width: '120px',
                },
            ]}
            headerActions={
                !readOnly ? (
                    <button
                        type="button"
                        onClick={onAddItem}
                        className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-black transition-all shadow-sm"
                    >
                        <TbPlus size={18} /> เพิ่มรายการเบ็ดเตล็ด
                    </button>
                ) : undefined
            }
            footer={
                items.length > 0 ? (
                    <div className="bg-slate-50/50 border-t border-slate-100 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 flex flex-col md:flex-row md:items-center md:justify-end gap-4 md:gap-10">
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">จำนวนรวม</span>
                            <span className="text-lg font-black text-slate-800">{totalQty}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">มูลค่ารวม</span>
                            <span className="text-xl font-black text-primary-600">
                                ฿{totalAmount.toLocaleString()}
                            </span>
                        </div>
                    </div>
                ) : null
            }
        />
        </div>
    );
};

export default ReturnItemsView;
