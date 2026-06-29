import DataGrid, { type DataGridColumn } from '@/components/data-display/DataGrid';
import { fmtDate, fmtMoney } from './creditApprovalUtils';

const thCls = 'bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-600 border-b border-slate-200 whitespace-nowrap';

interface ContractHistoryRow {
  id: number;
  customerCode: string;
  contractNo: string;
  branch: string;
  salesDate: string;
  salesPrice: number;
  paidAmount: number;
  remainingDebtor: number;
}

interface ApprovalHistoryTabProps {
  hasSelection?: boolean;
}

export const ApprovalHistoryTab = ({ hasSelection }: ApprovalHistoryTabProps) => {
  if (!hasSelection) {
    return (
      <p className="text-sm text-slate-400 py-8 text-center">เลือกรายการใบคำขอสินเชื่อจากแท็บรายการก่อน</p>
    );
  }

  const columns: DataGridColumn<ContractHistoryRow>[] = [
    { key: 'customerCode', header: 'รหัสลูกค้า', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    { key: 'contractNo', header: 'เลขที่สัญญา', headerClassName: thCls, className: 'px-2 py-1.5 text-xs font-medium' },
    { key: 'branch', header: 'สาขา', headerClassName: thCls, className: 'px-2 py-1.5 text-xs' },
    {
      key: 'salesDate',
      header: 'วันที่ขาย',
      headerClassName: thCls,
      className: 'px-2 py-1.5 text-xs',
      render: (row) => fmtDate(row.salesDate),
    },
    {
      key: 'salesPrice',
      header: 'ราคาขาย',
      headerClassName: thCls,
      align: 'right',
      className: 'px-2 py-1.5 text-xs tabular-nums',
      render: (row) => fmtMoney(row.salesPrice),
    },
    {
      key: 'paidAmount',
      header: 'ชำระแล้ว',
      headerClassName: thCls,
      align: 'right',
      className: 'px-2 py-1.5 text-xs tabular-nums',
      render: (row) => fmtMoney(row.paidAmount),
    },
    {
      key: 'remainingDebtor',
      header: 'ลูกหนี้คงเหลือ',
      headerClassName: thCls,
      align: 'right',
      className: 'px-2 py-1.5 text-xs tabular-nums',
      render: (row) => fmtMoney(row.remainingDebtor),
    },
  ];

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <DataGrid
          columns={columns}
          data={[]}
          emptyMessage="ไม่พบประวัติการทำสัญญา"
          containerClassName="min-w-[700px]"
        />
      </div>
    </div>
  );
};
