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
    { header: 'รหัสสาขา', key: 'branchCode', align: 'left', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', className: 'text-gray-800' },
    { header: 'เลขที่ใบคำขอสินเชื่อ', key: 'creditRequestNo', align: 'left', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', className: 'font-semibold text-orange-600' },
    { header: 'วันที่ใบคำขอสินเชื่อ', key: 'requestDate', align: 'left', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', className: 'text-gray-800' },
    { header: 'ชื่อลูกค้า', key: 'customerName', align: 'left', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', className: 'font-medium' },
    { header: 'จำนวนเงินขอสินเชื่อ', key: 'amount', align: 'right', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', render: (item) => <span className="tabular-nums font-medium">{item.amount.toLocaleString('th-TH')}</span> },
    { header: 'รหัสพนักงานที่ LOCK', key: 'salespersonId', align: 'left', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', className: 'text-gray-800' },
    { header: 'LOCK', key: 'lock', align: 'center', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b border-r', render: (item) => item.lock ? <span className="inline-flex items-center rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-[11px] font-bold text-purple-600">Lock</span> : null },
    { header: 'สถานะ', key: 'status', align: 'center', headerClassName: 'bg-[#dbeafe] text-[#1e3a8a] border-[#93c5fd] font-bold text-[13px] border-b', render: (item) => <StatusBadge status={item.status} label={STATUS_CONFIG[item.status]?.label || item.status} color={STATUS_CONFIG[item.status]?.color || ''} /> },
  ];

  return (
    <div className="border-t-2 border-orange-500 mt-0">
      <DataGrid
        columns={listColumns}
        data={searched ? rows : []}
        emptyMessage={!searched ? "ไม่พบข้อมูล กรุณาค้นหา" : "ไม่พบข้อมูล"}
        onRowClick={(item) => setSelectedId(item.id as number)}
        rowClassName={(item) => selectedId === item.id ? 'bg-orange-50/60' : 'hover:bg-orange-50/40'}
      />
    </div>
  );
}
