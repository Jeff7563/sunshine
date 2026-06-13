import { Outlet } from 'react-router-dom';
import {
  TbCash,
  TbFileInvoice,
  TbHistory,
  TbFileReport,
  TbArrowsShuffle,
  TbSettings,
  TbReceiptRefund,
  TbCreditCard,
  TbReportMoney,
} from 'react-icons/tb';

import SubNavbar, { SubNavbarItem } from '@/components/navigation/SubNavbar';



const financeMenuItems: SubNavbarItem[] = [
  {
    id: 'payment',
    label: 'บันทึกการรับชำระ',
    icon: TbCash,
    children: [
      { path: '/finance/payment', label: 'บันทึกการรับชำระ' },
      { path: '/finance/payment/deposit', label: 'รับชำระเงินมัดจำ' },
      { path: '/finance/payment/installment', label: 'รับชำระค่างวด' },
      {
        label: 'บันทึกคืนเงิน',
        children: [
          { path: '/finance/payment/refund-deposit', label: 'คืนเงินมัดจำ' },
          { path: '/finance/payment/refund-overpay', label: 'คืนเงินเกิน' },
        ],
      },
    ],
  },
  {
    id: 'receipt',
    label: 'ใบเสร็จ / ใบกำกับ',
    icon: TbFileInvoice,
    children: [
      { path: '/finance/receipt', label: 'ออกใบเสร็จรับเงิน' },
      { path: '/finance/receipt/tax-invoice', label: 'ออกใบกำกับภาษี' },
      { path: '/finance/receipt/cancel', label: 'ยกเลิกใบเสร็จ' },
    ],
  },
  {
    id: 'report',
    label: 'รายงาน',
    icon: TbFileReport,
    path: '/finance/report',
  },
  {
    id: 'activity',
    label: 'รายการความเคลื่อนไหว',
    icon: TbArrowsShuffle,
    path: '#',
  },
  {
    id: 'history',
    label: 'ประวัติการชำระ',
    icon: TbHistory,
    path: '/finance/history',
  },
  {
    id: 'tools',
    label: 'เครื่องมืออื่น ๆ',
    icon: TbSettings,
    children: [
      { path: '#', label: 'ปรับปรุงยอดค้างชำระ' },
      { path: '#', label: 'ตรวจสอบใบเสร็จซ้ำ' },
    ],
  },
];

const FinanceLayout = () => {
  return (
    <div className="space-y-6">
      <SubNavbar items={financeMenuItems} title="ระบบงานการเงิน" />

      {/* Main Content Area */}
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
};

export default FinanceLayout;