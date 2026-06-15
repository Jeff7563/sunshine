import { DataGrid } from '@/components/data-display';
import type { DataGridColumn } from '@/components/data-display/DataGrid';
import { StatusBadge } from '../../../components/SalesUI';
import { STATUS_CONFIG } from './constants';
import type { CreditRequestRow } from './types';

interface ListTabProps {
  rows: CreditRequestRow[];
  searched: boolean;
  selectedId: number | null;
  setSelectedId: (id: number) => void;
}

export function ListTab({ rows, searched, selectedId, setSelectedId }: Readonly<ListTabProps>) {
  const listColumns: DataGridColumn<CreditRequestRow>[] = [
    { header: 'รหัสสาขา', key: 'branchCode', align: 'left', className: 'text-gray-800' },
    { header: 'เลขที่ใบคำขอสินเชื่อ', key: 'creditRequestNo', align: 'left', className: 'font-semibold text-primary-600' },
    { header: 'วันที่ใบคำขอสินเชื่อ', key: 'requestDate', align: 'left', className: 'text-gray-800' },
    { header: 'ชื่อลูกค้า', key: 'customerName', align: 'left', className: 'font-medium' },
    { header: 'จำนวนเงินขอสินเชื่อ', key: 'amount', align: 'right', render: (item) => <span className="tabular-nums font-medium">{item.amount.toLocaleString('th-TH')}</span> },
    { header: 'รหัสพนักงานที่ LOCK', key: 'salespersonId', align: 'left', className: 'text-gray-800' },
    { header: 'LOCK', key: 'lock', align: 'center', render: (item) => item.lock ? <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-600">Lock</span> : null },
    { header: 'สถานะ', key: 'status', align: 'center', render: (item) => <StatusBadge status={item.status} label={STATUS_CONFIG[item.status]?.label || item.status} color={STATUS_CONFIG[item.status]?.color || ''} /> },
  ];

  return (
    <div className="mt-0">
      <DataGrid
        columns={listColumns}
        data={searched ? rows : []}
        emptyMessage={!searched ? "ไม่พบข้อมูล กรุณาค้นหา" : "ไม่พบข้อมูล"}
        onRowClick={(item) => setSelectedId(item.id as number)}
        rowClassName={(item) => selectedId === item.id ? 'bg-primary-50/60' : 'hover:bg-primary-50/40'}
      />
    </div>
  );
}
