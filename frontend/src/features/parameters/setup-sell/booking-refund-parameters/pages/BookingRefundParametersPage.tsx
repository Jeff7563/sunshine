import { TbRefresh, TbSettings } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import SetupPageHeader from '@/components/setup/SetupPageHeader';
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import { useBookingRefundParametersPage } from '@/regionAPI/sl/sl_booking_refund_parameters/useBookingRefundParametersPage';
import type {
  SlBookingRefundApprovalRemarkItem,
  SlBookingRefundApprovalStatusItem,
} from '@/regionAPI/sl/sl_booking_refund_parameters/types';

const statusColumns: ColumnDefinition<SlBookingRefundApprovalStatusItem>[] = [
  { header: 'รหัสสถานะ', key: 'status_code', width: '25%' },
  { header: 'ชื่อสถานะ', key: 'status_name', width: '55%' },
  {
    header: 'สถานะ',
    align: 'center',
    width: '20%',
    render: (item) => (
      <span className={item.is_active ? 'text-green-600' : 'text-red-600'}>
        {item.is_active ? 'เปิด' : 'ปิด'}
      </span>
    ),
  },
];

const remarkColumns: ColumnDefinition<SlBookingRefundApprovalRemarkItem>[] = [
  { header: 'รหัสหมายเหตุ', key: 'remark_code', width: '25%' },
  { header: 'ชื่อหมายเหตุ', key: 'remark_name', width: '55%' },
  {
    header: 'สถานะ',
    align: 'center',
    width: '20%',
    render: (item) => (
      <span className={item.is_active ? 'text-green-600' : 'text-red-600'}>
        {item.is_active ? 'เปิด' : 'ปิด'}
      </span>
    ),
  },
];

const BookingRefundParametersPage = () => {
  const {
    statusOptions,
    remarkOptions,
    loading,
    error,
    isResetting,
    handleResetDefaults,
  } = useBookingRefundParametersPage();

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="พารามิเตอร์การอนุมัติคืนเงินมัดจำ"
        subtitle="ดูรายการสถานะและหมายเหตุที่ใช้ในการอนุมัติคืนเงินมัดจำ"
        icon={TbSettings}
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleResetDefaults}
          disabled={loading || isResetting}
          className="inline-flex items-center gap-2 rounded-lg bg-primary-500 px-5 py-2.5 text-sm font-semibold text-primary-text shadow-md transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <TbRefresh className="h-4 w-4" />
          {isResetting ? 'กำลังรีเซ็ต...' : 'รีเซ็ตเป็นค่าเริ่มต้น'}
        </button>
      </div>

      <DashboardMainTable
        title="สถานะการอนุมัติ"
        subtitle={`${statusOptions.length} รายการ`}
        icon={FaListUl}
        columns={statusColumns}
        data={statusOptions}
        loading={loading}
      />

      <DashboardMainTable
        title="หมายเหตุการอนุมัติ"
        subtitle={`${remarkOptions.length} รายการ`}
        icon={FaListUl}
        columns={remarkColumns}
        data={remarkOptions}
        loading={loading}
      />
    </div>
  );
};

export default BookingRefundParametersPage;
