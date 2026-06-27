import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import type { ColumnDefinition } from '@/components/data-display/DashboardMainTable';
import { MdCancelPresentation } from 'react-icons/md';

interface CanceledContractTabProps {
  isLoading?: boolean;
}

export const CanceledContractTab: React.FC<CanceledContractTabProps> = ({ isLoading = false }) => {
  const columns: ColumnDefinition<any>[] = [
    { key: 'contractNo', header: 'เลขที่สัญญา', align: 'center', width: '150px' },
    { key: 'branch', header: 'สาขา', align: 'center', width: '100px' },
    { key: 'customerCode', header: 'รหัสลูกค้า', align: 'center', width: '120px' },
    { key: 'saleType', header: 'ประเภทการขาย', align: 'center', width: '150px' },
    { key: 'chassisNo', header: 'เลขตัวถัง', align: 'center', width: '200px' },
    { key: 'saleDate', header: 'วัน/เดือน/ปีที่ขาย', align: 'center', width: '150px' },
    { key: 'deleteDate', header: 'วันที่ลบรายการ', align: 'center', width: '150px' },
    { key: 'deletedBy', header: 'รหัสผู้ลบรายการ', align: 'center', width: '150px' }
  ];

  return (
    <DashboardMainTable
      title="รายการสัญญาที่ถูกยกเลิก"
      icon={MdCancelPresentation}
      columns={columns}
      data={[]}
      emptyMessage={isLoading ? "กำลังค้นหาข้อมูล..." : "ไม่พบข้อมูลสัญญาที่ถูกยกเลิก"}
      isWhiteHeader={true}
    />
  );
};
