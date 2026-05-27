import React from 'react';
import { MdCancel } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

const mockCanceled = [
  {
    id: 1,
    contractNo: 'CON-23005',
    branch: 'สาขาบางนา',
    customerCode: 'CUS-2023055',
    saleType: 'ขายผ่อน',
    chassisNo: 'MRH555555555',
    saleDate: '10/10/2566',
    cancelDate: '20/12/2566',
    reason: 'ลูกค้าเปลี่ยนใจ',
    canceledBy: 'EMP-001',
  }
];

export const CanceledAccountTab: React.FC<{ isLoading?: boolean }> = ({ isLoading }) => {
  return (
    <div className="flex flex-col gap-6">
      <DashboardMainTable
        title="บัญชีที่เลิกใช้แล้ว"
        icon={MdCancel}
        isWhiteHeader={true}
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
        data={mockCanceled}
        emptyMessage="ไม่พบข้อมูลบัญชีที่เลิกใช้แล้ว"
      />
    </div>
  );
};
