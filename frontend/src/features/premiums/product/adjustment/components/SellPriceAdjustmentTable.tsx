import React from 'react';
import { TbCurrencyDollar } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { InputField } from '@/components';
import type { SellPriceProductRow } from '../sellPriceConstants';

interface SellPriceAdjustmentTableProps {
    items: SellPriceProductRow[];
    onChangeItem: (id: string, patch: Partial<SellPriceProductRow>) => void;
    onToggleAll: (selected: boolean) => void;
}

const formatPrice = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SellPriceAdjustmentTable: React.FC<SellPriceAdjustmentTableProps> = ({
    items,
    onChangeItem,
    onToggleAll,
}) => {
    const allSelected = items.length > 0 && items.every(item => item.selected);
    const someSelected = items.some(item => item.selected);

    return (
        <DashboardMainTable
            title="รายการราคาขายสินค้า"
            subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
            icon={TbCurrencyDollar}
            isWhiteHeader={true}
            data={items}
            emptyMessage="ยังไม่มีรายการสินค้า กรุณาเลือกกลุ่มสินค้าหรือค้นหาชื่อสินค้า"
            columns={[
                {
                    header: (
                        <input
                            type="checkbox"
                            checked={allSelected}
                            ref={el => {
                                if (el) el.indeterminate = someSelected && !allSelected;
                            }}
                            onChange={e => onToggleAll(e.target.checked)}
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                            aria-label="เลือกทั้งหมด"
                        />
                    ),
                    width: '48px',
                    align: 'center',
                    render: (item: SellPriceProductRow) => (
                        <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={e => onChangeItem(item.id, { selected: e.target.checked })}
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                            aria-label={`เลือก ${item.code}`}
                        />
                    ),
                },
                {
                    header: 'รหัสสินค้า',
                    key: 'code',
                    className: 'text-primary-600 font-bold',
                    width: '140px',
                },
                {
                    header: 'ราคาขาย ระดับ 1',
                    align: 'right',
                    render: (item: SellPriceProductRow) => (
                        <InputField
                            type="number"
                            min={0}
                            step={0.01}
                            value={item.priceL1}
                            onChange={e => onChangeItem(item.id, { priceL1: Number(e.target.value) || 0 })}
                            className="text-right w-32 ml-auto"
                        />
                    ),
                },
                {
                    header: 'ราคาขาย ระดับ 2',
                    align: 'right',
                    render: (item: SellPriceProductRow) => (
                        <InputField
                            type="number"
                            min={0}
                            step={0.01}
                            value={item.priceL2}
                            onChange={e => onChangeItem(item.id, { priceL2: Number(e.target.value) || 0 })}
                            className="text-right w-32 ml-auto"
                        />
                    ),
                },
                {
                    header: 'ราคาขาย ระดับ 3',
                    align: 'right',
                    render: (item: SellPriceProductRow) => (
                        <InputField
                            type="number"
                            min={0}
                            step={0.01}
                            value={item.priceL3}
                            onChange={e => onChangeItem(item.id, { priceL3: Number(e.target.value) || 0 })}
                            className="text-right w-32 ml-auto"
                        />
                    ),
                },
                {
                    header: 'ราคาขาย ระดับ 4',
                    align: 'right',
                    render: (item: SellPriceProductRow) => (
                        <InputField
                            type="number"
                            min={0}
                            step={0.01}
                            value={item.priceL4}
                            onChange={e => onChangeItem(item.id, { priceL4: Number(e.target.value) || 0 })}
                            className="text-right w-32 ml-auto"
                        />
                    ),
                },
                {
                    header: 'สรุป L1',
                    align: 'right',
                    render: (item: SellPriceProductRow) => (
                        <span className="text-slate-500 font-medium text-sm">{formatPrice(item.priceL1)}</span>
                    ),
                },
            ]}
        />
    );
};

export default SellPriceAdjustmentTable;
