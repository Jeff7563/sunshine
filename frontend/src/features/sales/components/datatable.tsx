// Main data table showing cost and income side-by-side

import { MrrData } from './mrr_types';
import { CostTable } from './costtable';
import { IncomeTable } from './incometable';

type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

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
