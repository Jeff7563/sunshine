import {
  ShoppingCart,
  Package,
  BarChart2,
  Settings,
  CreditCard,
  Search,
  Shield,
  GitBranch,
  type LucideIcon,
} from 'lucide-react';

export type DashboardModuleItem = {
  label: string;
  path?: string;
};

export type DashboardModuleGroup = {
  group: string;
  color: string;
  bg: string;
  border: string;
  icon: LucideIcon;
  primaryPath: string;
  items: DashboardModuleItem[];
};

export const DASHBOARD_MODULES: DashboardModuleGroup[] = [
  {
    group: 'งานขาย',
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    icon: ShoppingCart,
    primaryPath: '/sales/order/dashboard',
    items: [
      { label: 'ใบเสนอราคา (Quotation)', path: '/sales/quotation/dashboard' },
      { label: 'การจองและมัดจำ', path: '/sales/booking/dashboard' },
      { label: 'ใบคำขอสินเชื่อ', path: '/sales/installment/credit-request' },
      { label: 'สัญญาเช่าซื้อ', path: '/sales/mrr/dashboard' },
      { label: 'รับชำระงวด', path: '/sales/mrr' },
      { label: 'โอนย้ายสินค้า', path: '/sales-transfer/moved-system-data/dashboard' },
      { label: 'Cash Sales', path: '/sales/installment/cash-request' },
      { label: 'คืนเงินมัดจำ', path: '/sales/booking-refund/record' },
    ],
  },
  {
    group: 'คลังสินค้า',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    icon: Package,
    primaryPath: '/stock/dashboard',
    items: [
      { label: 'สต็อกรถมอเตอร์ไซค์', path: '/stock/dashboard' },
      { label: 'โอนย้ายระหว่างสาขา', path: '/stock/transfer' },
      { label: 'รับสินค้าเข้าคลัง', path: '/stock/receive' },
      { label: 'ตรวจนับสต็อก', path: '/stock/dashboard' },
      { label: 'สอบถามสินค้าคงเหลือ', path: '/inquiry-dashboard' },
      { label: 'ติดตามสถานะรถ', path: '/stock/report/in-transit' },
    ],
  },
  {
    group: 'การเงิน & บัญชี',
    color: 'text-violet-500',
    bg: 'bg-violet-50',
    border: 'border-violet-100',
    icon: CreditCard,
    primaryPath: '/parameters/setup-finance',
    items: [
      { label: 'รับชำระเงิน', path: '/parameters/setup-finance/cashier/register' },
      { label: 'ลูกหนี้การค้า', path: '/sales/sales-report/sale-account/installment' },
      { label: 'ใบลดหนี้ (Credit Note)', path: '/premiums/credit-note' },
      { label: 'รายงานการเงิน', path: '/sales/sales-report/contract-summary/monthly-income' },
      { label: 'ภาษีและเอกสาร', path: '/parameters/setup-document/prefix-doc-os' },
    ],
  },
  {
    group: 'ของแถม & พรีเมี่ยม',
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    icon: GitBranch,
    primaryPath: '/premiums',
    items: [
      { label: 'จัดการของแถม', path: '/parameters/setup-gift/gift-stock' },
      { label: 'อะไหล่สมนาคุณ', path: '/premiums' },
      { label: 'ค่าเสื่อมราคา', path: '/premiums/depreciation' },
      { label: 'โอนย้ายของแถม', path: '/premiums/transfer' },
      { label: 'รายงานพรีเมี่ยม', path: '/premiums/reports' },
    ],
  },
  {
    group: 'สอบถามข้อมูล',
    color: 'text-cyan-500',
    bg: 'bg-cyan-50',
    border: 'border-cyan-100',
    icon: Search,
    primaryPath: '/inquiry-dashboard',
    items: [
      { label: 'สอบถามสต็อกรถ', path: '/inquiry-dashboard' },
      { label: 'สอบถามตามเงื่อนไข', path: '/inquiry-dashboard' },
      { label: 'ติดตามรถระหว่างทาง', path: '/stock/in-transit' },
      { label: 'รถพร้อมขาย', path: '/inquiry-dashboard' },
      { label: 'สต็อก ณ วันที่', path: '/inquiry-dashboard' },
    ],
  },
  {
    group: 'ตั้งค่าระบบ',
    color: 'text-slate-500',
    bg: 'bg-slate-50',
    border: 'border-slate-100',
    icon: Settings,
    primaryPath: '/parameters',
    items: [
      { label: 'ตั้งค่าองค์กร / สาขา', path: '/parameters/setup-company' },
      { label: 'ตั้งค่าสินค้า', path: '/parameters/setup-product' },
      { label: 'ตั้งค่าการขาย', path: '/parameters/setup-sell' },
      { label: 'ตั้งค่าเอกสาร', path: '/parameters/setup-document' },
      { label: 'ตั้งค่าการเงิน', path: '/parameters/setup-finance' },
      { label: 'ตั้งค่า Web / ธีม', path: '/parameters/setup-web' },
      { label: 'Scoring & Rejection', path: '/parameters/setup-scoring' },
    ],
  },
  {
    group: 'สิทธิ์และความปลอดภัย',
    color: 'text-red-500',
    bg: 'bg-red-50',
    border: 'border-red-100',
    icon: Shield,
    primaryPath: '/rbac',
    items: [
      { label: 'จัดการ User & Role', path: '/rbac' },
      { label: 'Permission Matrix', path: '/rbac' },
      { label: 'Template สิทธิ์', path: '/rbac' },
      { label: 'Audit Log', path: '/system-status/audit-logs' },
      { label: 'ประวัติการ Login', path: '/system-status/audit-logs' },
      { label: 'System Monitor', path: '/system-status/modules' },
    ],
  },
  {
    group: 'รายงาน & วิเคราะห์',
    color: 'text-orange-500',
    bg: 'bg-orange-50',
    border: 'border-orange-100',
    icon: BarChart2,
    primaryPath: '/ceo',
    items: [
      { label: 'รายงานการขาย', path: '/sales/sales-report/sale-check/order' },
      { label: 'Report Builder', path: '/sales/sales-report' },
      { label: 'Dashboard สรุปยอด', path: '/ceo' },
      { label: 'ติดตาม KPI', path: '/ceo' },
    ],
  },
];

export type QuickLaunchItem = {
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
};

export const QUICK_LAUNCH_ITEMS: QuickLaunchItem[] = [
  { label: 'งานขาย', description: 'ใบสั่งขาย & จอง', path: '/sales/order/dashboard', icon: ShoppingCart },
  { label: 'คลังสินค้า', description: 'สต็อก & โอนย้าย', path: '/stock/dashboard', icon: Package },
  { label: 'สอบถามข้อมูล', description: 'ค้นหา & รายงาน', path: '/inquiry-dashboard', icon: Search },
  { label: 'อนุมัติโอนย้าย', description: 'รายการรออนุมัติ', path: '/stock/transfer/approval', icon: GitBranch },
  { label: 'ตั้งค่าระบบ', description: 'พารามิเตอร์ & ธีม', path: '/parameters', icon: Settings },
  { label: 'สรุปผู้บริหาร', description: 'KPI & แนวโน้ม', path: '/ceo', icon: BarChart2 },
];
