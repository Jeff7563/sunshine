import { MdAccountBalanceWallet } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

interface GuaranteedAccountTabProps {
  isLoading?: boolean;
}

export const GuaranteedAccountTab: React.FC<GuaranteedAccountTabProps> = ({ isLoading }) => {
  return (
    <div className={`transition-opacity duration-300 ${isLoading ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <DashboardMainTable
        title="บัญชีที่ค้ำประกัน"
        icon={MdAccountBalanceWallet}
        loading={isLoading}
        columns={[
          { header: 'NO.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'เลขที่สัญญา', key: 'contractNo', className: 'font-bold text-primary-600' },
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
        data={[]}
        emptyMessage="ไม่พบบัญชีที่ค้ำประกัน"
      isWhiteHeader={true}
      />
    </div>
  );
};
