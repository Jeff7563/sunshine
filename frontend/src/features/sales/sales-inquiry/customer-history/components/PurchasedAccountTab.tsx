import { MdShoppingCart } from 'react-icons/md';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';

const purchasedData: any[] = [];

export const PurchasedAccountTab: React.FC<{ isLoading?: boolean }> = ({ isLoading }) => {
  return (
    <div className="flex flex-col gap-6">
      <DashboardMainTable
        title="บัญชีที่ซื้อ"
        icon={MdShoppingCart}
        loading={isLoading}
        columns={[
          { header: 'No.', render: (_, idx) => <span className="font-bold text-gray-400">{idx + 1}</span>, align: 'center', width: '60px' },
          { header: 'เลขที่สัญญา', key: 'contractNo', className: 'font-bold text-primary-600' },
          { header: 'สาขา', key: 'branch' },
          { header: 'รหัสลูกค้า', key: 'customerCode' },
          { header: 'ประเภทการขาย', key: 'saleType' },
          { header: 'เลขตัวถัง', key: 'chassisNo' },
          { header: 'วัน/เดือน/ปีที่ขาย', key: 'saleDate' },
          { header: 'ลูกหนี้คงเหลือ', key: 'remainingBalance', align: 'right', className: 'font-bold' },
          { header: 'ยอดค้างชำระ', key: 'overdueAmount', align: 'right', className: 'font-bold text-red-500' },
          { 
            header: 'สถานะ', 
            key: 'status', 
            render: (item) => (
              <span className={`px-2 py-0.5 rounded-md ${item.status === 'ปกติ' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                {item.status}
              </span>
            )
          },
        ]}
        data={purchasedData}
        emptyMessage="ไม่พบข้อมูลรายการบัญชีที่ซื้อ"
      isWhiteHeader={true}
      />
    </div>
  );
};
