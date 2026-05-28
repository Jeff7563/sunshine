// ไฟล์: datatable.tsx
// คำอธิบาย: คอมโพเนนต์ตารางข้อมูลหลัก จัดวางตารางต้นทุนและรายได้เคียงกัน
// - ห่อ `CostTable` และ `IncomeTable` เพื่อแสดงมุมมอง P&L แบบคู่

import { MrrData, RowDef } from './mrr_types.ts';
import { CostTable } from './costtable';
import { IncomeTable } from './incometable';

interface DataTableProps {
  data: MrrData;
  onUpdate: (field: keyof MrrData, value: number) => void;
  costRows: RowDef[];
  incomeRows: RowDef[];
}

export function DataTable({ data, onUpdate, costRows, incomeRows }: Readonly<DataTableProps>) {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="grid grid-cols-2 divide-x divide-gray-100">
        <CostTable data={data} onUpdate={onUpdate} rows={costRows} />
        <IncomeTable data={data} onUpdate={onUpdate} rows={incomeRows} />
      </div>
    </section>
  );
}
