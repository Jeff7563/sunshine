import DataGrid, { DataGridColumn } from '../../../../../components/data-display/DataGrid';

interface HistoryTabProps {
  searched: boolean;
}

export function HistoryTab({ searched }: Readonly<HistoryTabProps>) {
  const columns: DataGridColumn<any>[] = [
    { header: 'เลขที่สัญญา', key: 'contractNo', align: 'left' },
    { header: 'รหัสลูกค้า', key: 'customerCode', align: 'left' },
    { header: 'สาขา', key: 'branch', align: 'left' },
    { header: 'วันที่ขาย', key: 'saleDate', align: 'left' },
    { header: 'ราคาขาย', key: 'salePrice', align: 'right' },
    { header: 'ชำระแล้ว', key: 'paidAmount', align: 'right' },
    { header: 'ลูกหนี้คงเหลือ', key: 'remainingDebt', align: 'right' },
  ];

  return (
    <DataGrid
      columns={columns}
      data={[]}
      emptyMessage={!searched ? 'ไม่พบข้อมูล กรุณาค้นหา' : 'ไม่พบข้อมูล'}
    />
  );
}
