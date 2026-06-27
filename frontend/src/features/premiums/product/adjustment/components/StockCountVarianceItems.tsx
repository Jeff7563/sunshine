import React from 'react';
import { TbClipboardCheck, TbFolder, TbTrash } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { FormField, InputField } from '@/components';
import {
    calcDifference,
    calcDiffValue,
    type StockCountVarianceItem,
} from '../stockCountVarianceConstants';

interface StockCountVarianceItemsProps {
    items: StockCountVarianceItem[];
    selectedCode: string;
    partNoSearch: string;
    onPartNoSearchChange: (value: string) => void;
    onSelectItem: (item: StockCountVarianceItem) => void;
    onAddItem: () => void;
    onDeleteItem: (id: string) => void;
    onChangeItem: (id: string, patch: Partial<StockCountVarianceItem>) => void;
}

const formatNum = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

const StockCountVarianceItems: React.FC<StockCountVarianceItemsProps> = ({
    items,
    selectedCode,
    partNoSearch,
    onPartNoSearchChange,
    onSelectItem,
    onAddItem,
    onDeleteItem,
    onChangeItem,
}) => {
    const totalDiffValue = items.reduce((sum, item) => sum + calcDiffValue(item), 0);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="รหัสสินค้า">
                    <InputField readOnly value={selectedCode} placeholder="รหัสสินค้า..." />
                </FormField>
                <FormField label="ไปที่ Partno">
                    <InputField
                        value={partNoSearch}
                        onChange={e => onPartNoSearchChange(e.target.value)}
                        placeholder="กรอกรหัสสินค้า..."
                    />
                </FormField>
            </div>

            <DashboardMainTable
                title="รายการสินค้าที่เช็คสต็อก"
                subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                icon={TbClipboardCheck}
                isWhiteHeader={true}
                data={items}
                emptyMessage="ยังไม่มีรายการ — กด Next Item เพื่อเพิ่มสินค้า"
                headerActions={
                    <div className="flex gap-3">
                        <div
                            role="button"
                            tabIndex={0}
                            onClick={onAddItem}
                            onKeyDown={e => e.key === 'Enter' && onAddItem()}
                            className="flex h-[42px] rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm cursor-pointer hover:border-primary-500 transition-all select-none"
                        >
                            <span className="px-4 py-2.5 text-xs font-bold text-gray-500 flex items-center">
                                Next Item
                            </span>
                            <div className="w-12 flex items-center justify-center shrink-0 bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 transition-colors">
                                <TbFolder size={20} />
                            </div>
                        </div>
                    </div>
                }
                columns={[
                    {
                        header: 'ลำดับที่',
                        render: (_item, index) => (
                            <span className="text-slate-400 font-bold">{index + 1}</span>
                        ),
                        width: '70px',
                        align: 'center',
                    },
                    {
                        header: 'รหัสสินค้า',
                        render: (item: StockCountVarianceItem) => (
                            <button
                                type="button"
                                onClick={() => onSelectItem(item)}
                                className="text-primary-600 font-bold hover:underline text-left"
                            >
                                {item.code}
                            </button>
                        ),
                        width: '130px',
                    },
                    {
                        header: 'ยอดในเครื่อง',
                        render: (item: StockCountVarianceItem) => (
                            <span className="font-medium text-slate-600">{formatNum(item.systemQty)}</span>
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'ยอดตรวจนับ',
                        render: (item: StockCountVarianceItem) => (
                            <InputField
                                type="number"
                                value={item.countedQty}
                                onChange={e =>
                                    onChangeItem(item.id, { countedQty: Number(e.target.value) || 0 })
                                }
                                className="text-right w-24 ml-auto"
                            />
                        ),
                        align: 'right',
                        width: '120px',
                    },
                    {
                        header: 'ผลต่าง',
                        render: (item: StockCountVarianceItem) => {
                            const diff = calcDifference(item);
                            return (
                                <span
                                    className={`font-bold ${diff < 0 ? 'text-rose-500' : diff > 0 ? 'text-emerald-600' : 'text-slate-500'}`}
                                >
                                    {diff > 0 ? '+' : ''}
                                    {formatNum(diff)}
                                </span>
                            );
                        },
                        align: 'right',
                        width: '100px',
                    },
                    {
                        header: 'ต้นทุน/หน่วย',
                        render: (item: StockCountVarianceItem) => (
                            <span className="text-slate-500 font-medium">฿{formatNum(item.unitCost)}</span>
                        ),
                        align: 'right',
                        width: '110px',
                    },
                    {
                        header: 'มูลค่าผลต่าง',
                        render: (item: StockCountVarianceItem) => {
                            const val = calcDiffValue(item);
                            return (
                                <span className={`font-black ${val < 0 ? 'text-rose-500' : 'text-slate-900'}`}>
                                    ฿{formatNum(val)}
                                </span>
                            );
                        },
                        align: 'right',
                        width: '120px',
                    },
                    {
                        header: 'จัดการ',
                        render: (item: StockCountVarianceItem) => (
                            <button
                                type="button"
                                onClick={() => onDeleteItem(item.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-slate-100 text-xs font-bold"
                            >
                                <TbTrash size={14} />
                                Delete Item
                            </button>
                        ),
                        align: 'center',
                        width: '130px',
                    },
                ]}
                footer={
                    items.length > 0 ? (
                        <div className="bg-slate-50/50 border-t border-slate-100 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 flex justify-end">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                                    มูลค่าผลต่างรวม
                                </span>
                                <span
                                    className={`text-xl font-black ${totalDiffValue < 0 ? 'text-rose-500' : 'text-primary-600'}`}
                                >
                                    ฿{formatNum(totalDiffValue)}
                                </span>
                            </div>
                        </div>
                    ) : null
                }
            />
        </div>
    );
};

export default StockCountVarianceItems;
