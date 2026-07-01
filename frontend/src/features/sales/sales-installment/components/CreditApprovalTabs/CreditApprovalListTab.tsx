import DataGrid, { type DataGridColumn } from '@/components/data-display/DataGrid';
import type { CreditRequestRow } from '@/regionAPI/sl/pageHooks/sales-installment/types';
import { STATUS_LABEL, STATUS_ROW_TEXT, fmtDate, fmtMoney } from '@/regionAPI/sl/pageHooks/sales-installment/utils/creditApprovalUtils';

const thCls = 'bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-600 border-b border-slate-200 whitespace-nowrap';

interface CreditApprovalListTabProps {
  rows: CreditRequestRow[];
  selectedId: number | null;
  onSelect: (row: CreditRequestRow) => void;
  loading?: boolean;
}

export const CreditApprovalListTab = ({
  rows,
  selectedId,
  onSelect,
  loading,
}: CreditApprovalListTabProps) => {
  const columns: DataGridColumn<CreditRequestRow>[] = [
    { key: 'branchCode', header: 'รหัสสาขา', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    {
      key: 'creditRequestNo',
      header: 'เลขที่ใบคำขอสินเชื่อ',
      headerClassName: thCls,
      className: 'px-2 py-1.5 text-xs font-medium',
    },
    {
      key: 'requestDate',
      header: 'วันที่ใบคำขอสินเชื่อ',
      headerClassName: thCls,
      className: 'px-2 py-1.5 text-xs',
      render: (row) => fmtDate(row.requestDate),
    },
    { key: 'customerName', header: 'ชื่อลูกค้า', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    {
      key: 'amount',
      header: 'จำนวนเงินขอสินเชื่อ',
      headerClassName: thCls,
      align: 'right',
      className: 'px-2 py-1.5 text-xs tabular-nums',
      render: (row) => fmtMoney(row.amount),
    },
    { key: 'salespersonId', header: 'รหัสพนักงาน', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    { key: 'lockBy', header: 'ที่ LOCK', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    {
      key: 'lock',
      header: 'LOCK',
      headerClassName: thCls,
      align: 'center',
      className: 'px-2 py-1.5 text-xs',
      render: (row) => (row.lock ? 'L' : ''),
    },
    {
      key: 'status',
      header: 'สถานะ',
      headerClassName: thCls,
      align: 'center',
      className: 'px-2 py-1.5 text-xs',
      render: (row) => (
        <span className={STATUS_ROW_TEXT[row.status] || ''}>
          {row.status} : {STATUS_LABEL[row.status] || row.status}
        </span>
      ),
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden min-h-[280px]">
      {loading ? (
        <div className="flex items-center justify-center py-16 text-sm text-slate-400">กำลังโหลดข้อมูล...</div>
      ) : (
        <div className="overflow-x-auto">
          <DataGrid
            columns={columns}
            data={rows}
            containerClassName="min-w-[900px]"
            emptyMessage="ไม่พบรายการใบคำขอสินเชื่อ — กดค้นหาข้อมูล"
            onRowClick={onSelect}
            rowClassName={(row) =>
              `${STATUS_ROW_TEXT[row.status] || ''} ${
                selectedId === row.id ? 'bg-primary-50 ring-1 ring-inset ring-primary-200' : ''
              }`
            }
          />
        </div>
      )}
    </div>
  );
};
