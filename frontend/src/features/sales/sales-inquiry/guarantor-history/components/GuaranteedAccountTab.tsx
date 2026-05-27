import React from 'react';
import { MdAccountBalanceWallet } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

interface GuaranteedAccountTabProps {
  isLoading?: boolean;
}

export const GuaranteedAccountTab: React.FC<GuaranteedAccountTabProps> = ({ isLoading }) => {
  const mockData = [
    { id: 1, contractNo: '010H-150400029', branch: '01', customerCode: '01ARS0000144', firstName: 'ชูชาติ', lastName: 'คำชมภู', salesType: 'ขายผ่อน', chassisNo: 'CH-123456', salesDate: '01/04/2560', outstandingBalance: '150,000.00', relationship: 'บิดา' },
    { id: 2, contractNo: 'OM-4042', branch: '01', customerCode: '1ARSL0023852', firstName: 'ผล', lastName: 'คำชมภู', salesType: 'ขายผ่อน', chassisNo: 'CH-987654', salesDate: '15/06/2562', outstandingBalance: '80,000.00', relationship: 'พี่ชาย' },
  ];

  return (
    <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <DashboardMainTable
        title="บัญชีที่ค้ำประกัน"
        icon={MdAccountBalanceWallet}
        isWhiteHeader={true}
        loading={isLoading}
        columns={[
          { header: 'NO.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'เลขที่สัญญา', key: 'contractNo', className: 'font-bold text-orange-600' },
          { header: 'สาขา', key: 'branch' },
          { header: 'รหัสลูกค้า', key: 'customerCode' },
          { header: 'ชื่อ', key: 'firstName' },
          { header: 'นามสกุล', key: 'lastName' },
          { header: 'ประเภทการขาย', key: 'salesType' },
          { header: 'เลขตัวถัง', key: 'chassisNo' },
          { header: 'วัน/เดือน/ปีที่ขาย', key: 'salesDate' },
          { header: 'ลูกหนี้คงเหลือ', key: 'outstandingBalance', align: 'right', className: 'font-bold text-green-600' },
          { header: 'ความสัมพันธ์', key: 'relationship' },
        ]}
        data={mockData}
        emptyMessage="ไม่พบบัญชีที่ค้ำประกัน"
      />
    </div>
  );
};
