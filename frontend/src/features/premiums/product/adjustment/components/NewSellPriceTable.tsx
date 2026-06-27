import React from 'react';
import { TbClock, TbCurrencyDollar } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { InputField } from '@/components';
import type { NewSellPriceRow } from '../newSellPriceConstants';
import { formatDisplayDate } from '../newSellPriceConstants';

interface NewSellPriceTableProps {
    items: NewSellPriceRow[];
    selectedId: string | null;
    onSelectRow: (id: string) => void;
    onChangeItem: (id: string, patch: Partial<NewSellPriceRow>) => void;
    onSetUpdateDateToday: () => void;
}

const formatPrice = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const statusLabel: Record<string, string> = {
    W: 'รอ Update',
    U: 'Update แล้ว',
};

const NewSellPriceTable: React.FC<NewSellPriceTableProps> = ({
    items,
    selectedId,
    onSelectRow,
    onChangeItem,
    onSetUpdateDateToday,
}) => (
    <div className="space-y-3">
        <DashboardMainTable
            title="รายการราคาขายใหม่"
            subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
            icon={TbCurrencyDollar}
            isWhiteHeader={true}
            data={items}
            emptyMessage="ยังไม่มีรายการ — กดเพิ่มเพื่อบันทึกราคาขายใหม่ หรือสอบถามตามวันที่ Update"
            headerActions={
                <button
                    type="button"
                    onClick={onSetUpdateDateToday}
                    className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-primary-600 hover:border-primary-300 transition-all shadow-sm"
                    title="ตั้งวันที่ Update เป็นวันนี้"
                >
                    <TbClock size={18} />
                </button>
            }
            columns={[
                {
                    header: '',
                    width: '40px',
                    align: 'center',
                    render: (item: NewSellPriceRow) => (
                        <span
                            className={`inline-block w-2 h-2 rounded-full ${selectedId === item.id ? 'bg-primary-500' : 'bg-transparent'}`}
                            aria-hidden
                        />
                    ),
                },
                {
                    header: 'รหัสสินค้า',
                    render: (item: NewSellPriceRow) => (
                        <button
                            type="button"
                            onClick={() => onSelectRow(item.id)}
                            className={`text-left font-bold text-sm ${selectedId === item.id ? 'text-primary-600' : 'text-slate-700'}`}
                        >
                            {item.code || '-'}
                        </button>
                    ),
                    width: '140px',
                },
                {
                    header: 'ราคาใหม่',
                    align: 'right',
                    render: (item: NewSellPriceRow) =>
                        item.status === 'U' ? (
                            <span className="font-bold text-slate-800">{formatPrice(item.newPrice)}</span>
                        ) : (
                            <InputField
                                type="number"
                                min={0}
                                step={0.01}
                                value={item.newPrice}
                                onChange={e => onChangeItem(item.id, { newPrice: Number(e.target.value) || 0 })}
                                className="text-right w-32 ml-auto"
                            />
                        ),
                },
                {
                    header: 'วันที่ Update',
                    render: (item: NewSellPriceRow) => (
                        <span className="text-slate-600">{formatDisplayDate(item.updateDate)}</span>
                    ),
                    width: '120px',
                },
                {
                    header: 'ราคาเก่า',
                    align: 'right',
                    render: (item: NewSellPriceRow) => (
                        <span className="text-slate-500 font-medium">{formatPrice(item.oldPrice)}</span>
                    ),
                    width: '120px',
                },
                {
                    header: 'วันที่บันทึก',
                    render: (item: NewSellPriceRow) => (
                        <span className="text-slate-500">{formatDisplayDate(item.recordDate)}</span>
                    ),
                    width: '120px',
                },
                {
                    header: 'สถานะ',
                    align: 'center',
                    width: '120px',
                    render: (item: NewSellPriceRow) => (
                        <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${
                                item.status === 'W'
                                    ? 'bg-amber-50 text-amber-600 border-amber-100'
                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                            }`}
                        >
                            {item.status} — {statusLabel[item.status]}
                        </span>
                    ),
                },
            ]}
        />

        <p className="text-xs text-primary-600 font-medium px-1">
            สถานะ → <span className="font-bold">W</span> : รอ Update ราคา &nbsp;|&nbsp; <span className="font-bold">U</span> : Update แล้ว
        </p>
    </div>
);

export default NewSellPriceTable;
