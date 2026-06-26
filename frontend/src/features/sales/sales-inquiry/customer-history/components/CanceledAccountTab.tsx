import { MdCancel } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

const canceledData: any[] = [];

export const CanceledAccountTab: React.FC<{ isLoading?: boolean }> = ({ isLoading }) => {
  return (
    <div className="flex flex-col gap-6">
      <DashboardMainTable
        title="บัญชีที่เลิกใช้แล้ว"
        icon={MdCancel}
        loading={isLoading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'เลขที่สัญญา', key: 'contractNo', className: 'font-bold text-red-600' },
          { header: 'สาขา', key: 'branch' },
          { header: 'รหัสลูกค้า', key: 'customerCode' },
          { header: 'ประเภทการขาย', key: 'saleType' },
          { header: 'เลขตัวถัง', key: 'chassisNo' },
          { header: 'วัน/เดือน/ปีที่ขาย', key: 'saleDate' },
          { header: 'วัน/เดือน/ปีที่เลิกใช้', key: 'cancelDate' },
          { header: 'สาเหตุที่เลิกใช้', key: 'reason', className: 'text-red-500' },
          { header: 'รหัสผู้บันทึกเลิกใช้', key: 'canceledBy' },
        ]}
        data={canceledData}
        emptyMessage="ไม่พบข้อมูลบัญชีที่เลิกใช้แล้ว"
      isWhiteHeader={true}
      />
    </div>
  );
};
