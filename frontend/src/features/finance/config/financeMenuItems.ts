import {
  TbCash,
  TbPrinter,
  TbSearch,
  TbTools,
} from 'react-icons/tb'
import type { SubNavbarItem, SubNavbarChild } from '@/components/navigation/SubNavbar'

/** เมนูย่อยภายใต้ "บันทึกการรับชำระ" */
export const FINANCE_PAYMENT_RECORD_CHILDREN: SubNavbarChild[] = [
  { label: 'บันทึกรับชำระ', path: '/finance/payment' },
  { label: 'ยกเลิกการรับค่างวด/ตัดสด', path: '/finance/cancel-installment' },
]

/** เมนูแถบนำทางระบบการเงิน (SubNavbar) */
export const FINANCE_SUB_NAV_ITEMS: SubNavbarItem[] = [
  {
    id: 'finance-payment-record',
    label: 'บันทึกการรับชำระ',
    icon: TbCash,
    children: [...FINANCE_PAYMENT_RECORD_CHILDREN],
  },
  {
    id: 'finance-inquiry',
    label: 'สอบถาม',
    icon: TbSearch,
    children: [
      { label: 'ยอดค้างชำระ และ รายละเอียดสัญญา', path: '/finance/inquiry/outstanding-contract' },
      { label: 'สอบถาม Status การรับเงิน', path: '/finance/inquiry/payment-status' },
      { label: 'สอบถาม Status การส่ง E-mail', path: '/finance/inquiry/email-status' },
    ],
  },
  {
    id: 'finance-reports',
    label: 'พิมพ์รายงาน',
    icon: TbPrinter,
    children: [
      {
        label: 'รายงานการรับชำระ',
        children: [
          {
            label: 'รับชำระตามวันที่รับเงิน',
            path: '/finance/reports/payment/by-receipt-date',
          },
          {
            label: 'การรับชำระเงินตามวันที่บันทึก',
            path: '/finance/reports/payment/by-record-date',
          },
          {
            label: 'การรับชำระตามเลขที่สัญญา',
            path: '/finance/reports/payment/by-contract-no',
          },
          {
            label: 'รับชำระตามรหัสลูกค้า',
            path: '/finance/reports/payment/by-customer',
          },
          {
            label: 'รายงานการรับหลังวันที่ปัจจุบัน',
            path: '/finance/reports/payment/after-current-date',
          },
          {
            label: 'รายงานการรับชำระเงินตามวันที่รับเงิน',
            path: '/finance/reports/payment/by-bill-receipt-date',
          },
        ],
      },
      {
        label: 'ยกเลิกการรับชำระ',
        children: [
          {
            label: 'ยกเลิกใบรับชั่วคราว',
            path: '/finance/reports/cancel-receipt/temporary',
          },
          {
            label: 'ยกเลิกใบเสร็จ(เช็ค)',
            path: '/finance/reports/cancel-receipt/cheque',
          },
        ],
      },
    ],
  },
  {
    id: 'finance-tools',
    label: 'Tools',
    icon: TbTools,
    children: [
      { label: 'AR / ลูกหนี้', path: '/finance/account-receivable-setup' },
      { label: 'ตั้งค่ารายการชำระ', path: '/parameters/setup-finance/payment-items' },
    ],
  },
]

export const FINANCE_PLACEHOLDER_ROUTES = [
  '/finance/inquiry/outstanding-contract',
  '/finance/inquiry/payment-status',
  '/finance/inquiry/email-status',
  '/finance/reports/payment/by-receipt-date',
  '/finance/reports/payment/by-record-date',
  '/finance/reports/payment/by-contract-no',
  '/finance/reports/payment/by-customer',
  '/finance/reports/payment/after-current-date',
  '/finance/reports/payment/by-bill-receipt-date',
  '/finance/reports/cashier',
  '/finance/reports/email-status',
  '/finance/reports/cancel-receipt/temporary',
  '/finance/reports/cancel-receipt/cheque',
] as const
