// ไฟล์: incometable.tsx
// คำอธิบาย: แสดงตารางรายการรายได้ (Income table)
// - ใช้แสดงรายการรายได้เป็นแถว พร้อมฟิลด์แก้ไขตัวเลข

import { MrrData } from './mrr_types.ts';
import { NumField } from './numfield';
import { calcTotalIncome, } from './mrr_utils.ts';

type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

interface IncomeTableProps {
    data: MrrData;
    onUpdate: (field: keyof MrrData, value: number) => void;
    rows: RowDef[];
}

export function IncomeTable({ data, onUpdate, rows }: Readonly<IncomeTableProps>) {
    const totalIncome = calcTotalIncome(data);

    return (
        <div>
            <div className="px-5 py-3 bg-primary-50 border-b border-primary-100">
                <p className="text-[11px] font-semibold text-primary-600 uppercase tracking-widest">รายได้</p>
                <p className="text-xs text-primary-500 mt-0.5">รายละเอียดรายได้และแหล่งที่มาของรายรับ</p>
            </div>
            <div className="divide-y divide-gray-50">
                {rows.map((row) =>
                    row ? (
                        <div key={String(row.field)} className="grid grid-cols-2 items-center px-5 py-2.5 gap-3 hover:bg-gray-50/50 transition-colors">
                            <span className="text-sm text-gray-600 leading-tight">{row.label}</span>
                            <NumField
                                value={data[row.field] ?? 0}
                                onChange={row.readOnly ? undefined : (v) => onUpdate(row.field, v)}
                                readOnly={row.readOnly}
                            />
                        </div>
                    ) : (
                        <div key={crypto.randomUUID()} className="py-2.5 px-5 h-[52px]" />
                    )
                )}
                {/* Total */}
                <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-primary-50/60 border-t border-primary-100">
                    <span className="text-sm font-bold text-gray-700">รวม (บาท)</span>
                    <NumField value={totalIncome} readOnly />
                </div>
            </div>
        </div>
    );
}
