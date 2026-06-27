import React from 'react';
import { TbFileText, TbPlus, TbX, TbEdit } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';

export interface DepreciationItem {
    id: number;
    code: string;
    name: string;
    category: string;
    qty: number;
    unitPrice: number;
    depRate: number;
    depValue: number;
}

interface DepreciationItemsProps {
    items: DepreciationItem[];
    onAddItem: () => void;
    onEditItem: (item: DepreciationItem) => void;
    onDeleteItem: (id: number) => void;
}

const DepreciationItems: React.FC<DepreciationItemsProps> = ({
    items,
    onAddItem,
    onEditItem,
    onDeleteItem,
}) => {
    const totalQty = items.reduce((sum, it) => sum + Number(it.qty || 0), 0);
    const totalDepValue = items.reduce((sum, it) => sum + Number(it.depValue || 0), 0);

    return (
        <div className="w-full space-y-6">
            {items.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                    <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                จำนวนรายการรวม
                            </span>
                            <span className="text-xl font-black text-slate-800">
                                {totalQty.toLocaleString()} รายการ
                            </span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                มูลค่ารวมที่ลดลง
                            </span>
                            <span className="text-2xl font-black text-rose-600">
                                ฿
                                {totalDepValue.toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                })}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="รายการสินค้าที่ตัดค่าเสื่อม"
                subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                icon={TbFileText}
                data={items}
                emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                isWhiteHeader={true}
                columns={[
                    {
                        header: 'ลำดับ',
                        render: (_item, index) => (
                            <span className="text-slate-400">{index + 1}</span>
                        ),
                        width: '50px',
                        align: 'center',
                    },
                    {
                        header: 'รหัสสินค้า',
                        key: 'code',
                        className: 'text-primary-600 font-bold group-hover:underline',
                        width: '120px',
                    },
                    {
                        header: 'ชื่อรายการสินค้า',
                        key: 'name',
                    },
                    {
                        header: 'ประเภท',
                        render: (item: DepreciationItem) => (
                            <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold border border-slate-200 uppercase">
                                {item.category}
                            </span>
                        ),
                        align: 'center',
                        width: '100px',
                    },
                    {
                        header: 'จำนวน',
                        render: (item: DepreciationItem) => (
                            <span className="font-bold text-slate-900 text-right">
                                {Number(item.qty || 0).toLocaleString()}
                            </span>
                        ),
                        align: 'right',
                        width: '90px',
                    },
                    {
                        header: 'ราคาทุนเดิม',
                        render: (item: DepreciationItem) => (
                            <span className="text-slate-500 text-right">
                                ฿
                                {Number(item.unitPrice || 0).toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                })}
                            </span>
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'อัตราลด (%)',
                        render: (item: DepreciationItem) => (
                            <span className="font-bold text-rose-600">{item.depRate}%</span>
                        ),
                        align: 'center',
                        width: '100px',
                    },
                    {
                        header: 'มูลค่าที่ลด',
                        render: (item: DepreciationItem) => (
                            <span className="font-bold text-rose-600 text-right">
                                ฿
                                {Number(item.depValue || 0).toLocaleString(undefined, {
                                    minimumFractionDigits: 2,
                                })}
                            </span>
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'จัดการ',
                        render: (item: DepreciationItem) => (
                            <div className="flex items-center justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEditItem(item);
                                    }}
                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 hover:border-primary-200 rounded-xl transition-all shadow-sm active:scale-90"
                                    title="แก้ไขรายการ"
                                >
                                    <TbEdit size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDeleteItem(item.id);
                                    }}
                                    className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-200 rounded-xl transition-all shadow-sm active:scale-90"
                                    title="ลบรายการ"
                                >
                                    <TbX size={16} />
                                </button>
                            </div>
                        ),
                        align: 'center',
                        width: '90px',
                    },
                ]}
                headerActions={
                    <button
                        type="button"
                        onClick={onAddItem}
                        className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                    >
                        <TbPlus size={16} /> เพิ่มรายการ
                    </button>
                }
                onRowClick={onEditItem}
                footer={null}
            />
        </div>
    );
};

export default DepreciationItems;
