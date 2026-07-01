import {
  TbCash,
  TbPrinter,
  TbSearch,
  TbTools,
} from 'react-icons/tb'
import type { SubNavbarItem, SubNavbarChild } from '@/components/navigation/SubNavbar'

/** เมนูย่อยภายใต้ "บันทึกการรับชำระ" ตามระบบเดิม */
export const FINANCE_PAYMENT_RECORD_CHILDREN: SubNavbarChild[] = [
  { label: 'บันทึกยอดยกมาเครื่อง Cashier', path: '/finance/cashier-opening-balance' },
  { label: 'บันทึกการรับชำระ', path: '/finance/payment' },
  { label: 'บันทึกใบแจ้งหนี้ค่างวด Bill Collector', path: '/finance/bill-collector-invoice' },
  { label: 'บันทึกการรับชำระเงินตาม Bill Collector', path: '/finance/bill-collector-payment' },
  { label: 'บันทึกปิดรอบเงินเพื่อ Pay In', path: '/finance/pay-in-close' },
  { label: 'ยกเลิกการรับค่างวด/ตัดสด', path: '/finance/cancel-installment' },
  {
    label: 'ระบบเช็ค',
    children: [
      { label: 'บันทึกเช็ค', path: '/finance/cheque/record' },
      { label: 'เช็คคืน', path: '/finance/cheque/return' },
      { label: 'สอบถามเช็ค', path: '/finance/cheque/inquiry' },
    ],
  },
  { label: 'ปรับปรุงงวดที่ขาด', path: '/finance/adjust-missing-installment' },
  { label: 'ปรับปรุงเช็คผ่าน กรณีมาจากการโอนข้อมูล', path: '/finance/adjust-cleared-cheque' },
  { label: 'พิมพ์ซ้ำเอกสารการรับเงิน', path: '/finance/reprint-receipt' },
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
      { label: 'รายงานการรับชำระ', path: '/finance/reports/payment' },
      { label: 'รายงาน Cashier', path: '/finance/reports/cashier' },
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
  '/finance/cashier-opening-balance',
  '/finance/bill-collector-invoice',
  '/finance/bill-collector-payment',
  '/finance/pay-in-close',
  '/finance/cancel-installment',
  '/finance/cheque/record',
  '/finance/cheque/return',
  '/finance/cheque/inquiry',
  '/finance/adjust-missing-installment',
  '/finance/adjust-cleared-cheque',
  '/finance/reprint-receipt',
  '/finance/inquiry/outstanding-contract',
  '/finance/inquiry/payment-status',
  '/finance/inquiry/email-status',
  '/finance/reports/payment',
  '/finance/reports/cashier',
] as const
