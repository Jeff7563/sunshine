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

  const columns: DataGridColumn<any>[] = [
    { key: 'createdAt', header: 'วันที่ขอสินเชื่อ', width: '150px', headerClassName: thCls },
    { key: 'branch', header: 'สาขา', headerClassName: thCls },
    { key: 'salesDate', header: 'วันที่ขาย', headerClassName: thCls },
    { key: 'customerName', header: 'ชื่อลูกค้า', width: '200px', headerClassName: thCls },
    { key: 'contractNo', header: 'เลขที่สัญญา', headerClassName: thCls },
    { key: 'salesPrice', header: 'ราคาขาย', headerClassName: thCls, align: 'right' },
    { key: 'paidAmount', header: 'ชำระแล้ว', headerClassName: thCls, align: 'right' },
    { key: 'outstandingBalance', header: 'จำนวนเงินที่ค้าง', headerClassName: thCls, align: 'right' },
    { key: 'remainingDebtor', header: 'ลูกหนี้คงเหลือ', headerClassName: thCls, align: 'right' },
    { key: 'contractStatus', header: 'สถานะในสัญญา(ผู้ซื้อ+ผู้ค้ำ)', headerClassName: thCls },
    { key: 'carCondition', header: 'สภาพรถ(ใหม่/มือสอง)', headerClassName: thCls },
    { key: 'status', header: 'สถานะสัญญา(ปกติ/ยึด)', headerClassName: thCls },
  ];

  const data: any[] = [];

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
