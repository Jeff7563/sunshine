// ไฟล์: costtable.tsx
// คำอธิบาย: แสดงตารางรายละเอียดต้นทุน/ค่าใช้จ่าย
// - ใช้แสดงรายการต้นทุนเป็นแถว และอนุญาตให้แก้ไขค่าด้วย `NumField`
// - คืนผลรวมต้นทุนสำหรับการคำนวณต่อไป

import { MrrData } from './mrr_types.ts';
import { NumField } from './numfield';
import { calcTotalCost } from './mrr_utils.ts';

type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

interface CostTableProps {
    data: MrrData;
    onUpdate: (field: keyof MrrData, value: number) => void;
    rows: RowDef[];
}

export function CostTable({ data, onUpdate, rows }: Readonly<CostTableProps>) {
    const totalCost = calcTotalCost(data);

    return (
        <div>
            <div className="px-5 py-3 bg-rose-50 border-b border-rose-100">
                <p className="text-[11px] font-semibold text-rose-500 uppercase tracking-widest">ต้นทุน</p>
                <p className="text-xs text-rose-400 mt-0.5">รายละเอียดต้นทุนและค่าใช้จ่ายที่เกี่ยวข้อง</p>
            </div>
            <div className="divide-y divide-gray-50">
                {rows.map((row, i) =>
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
                        <div key={`empty-cost-${i}`} className="py-2.5 px-5 h-[52px]" /> // NOSONAR
                    )
                )}
                {/* Total */}
                <div className="grid grid-cols-2 items-center px-5 py-3 gap-3 bg-rose-50/60 border-t border-rose-100">
                    <span className="text-sm font-bold text-gray-700">รวม (บาท)</span>
                    <NumField value={totalCost} readOnly />
                </div>
            </div>
        </div>
    );
}
