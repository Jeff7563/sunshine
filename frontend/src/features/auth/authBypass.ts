import type { Account, UserModule } from '@/regionAPI/auth/types';

const toBoolean = (value: unknown): boolean => {
  if (typeof value !== 'string') return false;
  const normalized = value.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
};

let devBypassForced = false;
let customBypassModules: UserModule[] | null = null;
let customBypassAccount: Account | null = null;

/**
 * เปิด dev bypass จาก import './bypass' ใน main.tsx
 * ไม่ต้องตั้ง VITE_AUTH_BYPASS แยก
 */
export const enableDevBypass = (options?: {
  account?: Account;
  modules?: UserModule[];
}): void => {
  devBypassForced = true;
  customBypassAccount = options?.account ?? null;
  customBypassModules = options?.modules ?? null;
};

/**
 * ⚠️  AUTH BYPASS - DEV ONLY
 *
<<<<<<< HEAD
 * เปิดใช้เมื่อ:
 * - import './bypass' ใน main.tsx (enableDevBypass)
 * - หรือ DEV mode + VITE_AUTH_BYPASS=true
 *
 * วิธีปิด:
 * 1. comment import './bypass' ใน main.tsx
 * 2. หรือ set VITE_AUTH_BYPASS=false
=======
 * เปิดใช้ dev auth bypass เมื่อ DEV mode + VITE_AUTH_BYPASS=true
 * เปิดสิทธิ์เข้าทุกหน้า (login จริง) เมื่อ DEV mode + VITE_OPEN_ALL_PERMISSIONS=true
 *
 * วิธีปิด:
 * 1. ลบหรือ set เป็น false ใน .env.development
 * 2. สำคัญ: ต้องปิด bypass ตอน production และตอนทดสอบกับ backend จริง
>>>>>>> Topper
 */
const readDevEnv = () =>
  (import.meta as {
    env?: {
      DEV?: boolean;
      VITE_AUTH_BYPASS?: string;
      VITE_OPEN_ALL_PERMISSIONS?: string;
    };
  }).env;

/** Mock login + mock modules (ไม่ใช้ token จริง) */
export const isAuthBypassEnabled = (): boolean => {
<<<<<<< HEAD
  const env = (import.meta as { env?: { DEV?: boolean; VITE_AUTH_BYPASS?: string } }).env;
  if (!env?.DEV) return false;
  return devBypassForced || toBoolean(env?.VITE_AUTH_BYPASS);
};

export const getBypassAccount = (): Account =>
  customBypassAccount ?? {
=======
  return false;
};

/** เปิดสิทธิ์เข้าทุกหน้าใน dev โดยยังใช้ login/backend จริง */
export const isOpenAllPermissionsEnabled = (): boolean => {
  return false;
};

export const isFullAccessEnabled = (): boolean => false;

export const getBypassAccount = (): Account => ({
>>>>>>> Topper
  acc_id: 1,
  ukh_id: 1,
  dep_id: 1,
  acc_user: 'dev-bypass',
  acc_fname: 'Dev',
  acc_lname: 'Bypass',
  nickname: 'Bypass',
  department: 'Development',
  role_codes: ['SUPER_ADMIN'],
};

const defaultBypassPermissions = {
  view: true,
  create: true,
  update: true,
  cancel: true,
  export: true,
  print: true,
};

export const getBypassModules = (): UserModule[] =>
  customBypassModules ?? [
  {
    id: 1,
    name: 'Dashboard',
    code: 'DASHBOARD',
    path: '/dashboard',
    icon: 'LayoutDashboard',
    order_num: 1,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [],
  },
  {
    id: 2,
    name: 'ข้อมูลรถจักรยานยนต์',
    code: 'MOTORCYCLES',
    path: '/motorcycles',
    icon: 'Database',
    order_num: 2,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [],
  },
  {
    id: 3,
    name: 'ระบบงานขาย',
    code: 'SALES',
    path: '/sales/booking',
    icon: 'ShoppingBag',
    order_num: 3,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 301, name: 'จองรถ', code: 'SALES_BOOKING', path: '/sales/booking', icon: 'TbLayoutGrid', order_num: 1, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 302, name: 'ขาย/ส่งมอบ', code: 'SALES_ORDER', path: '/sales/order', icon: 'TbLayoutGrid', order_num: 2, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 303, name: 'จัดไฟแนนซ์', code: 'SALES_FINANCE', path: '/sales/finance', icon: 'TbLayoutGrid', order_num: 3, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 304, name: 'ขอสินเชื่อ', code: 'SALES_INSTALLMENT_CREDIT_REQUEST', path: '/sales/installment/credit-request', icon: 'TbLayoutGrid', order_num: 4, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 305, name: 'อนุมัติสินเชื่อ', code: 'SALES_INSTALLMENT_CREDIT_APPROVAL', path: '/sales/installment/credit-approval', icon: 'TbLayoutGrid', order_num: 5, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 306, name: 'สัญญาเช่าซื้อ', code: 'SALES_INSTALLMENT_CONTRACT', path: '/sales/installment/contract', icon: 'TbLayoutGrid', order_num: 6, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 307, name: 'แก้ไขสัญญา', code: 'SALES_EDIT_INSTALLMENT', path: '/sales/edit-installment', icon: 'TbLayoutGrid', order_num: 7, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 308, name: 'พนักงานขาย', code: 'SALES_AGENTS', path: '/sales/agents', icon: 'TbLayoutGrid', order_num: 8, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 309, name: 'ใบนำส่งเงิน', code: 'SALES_MRR', path: '/sales/mrr', icon: 'TbLayoutGrid', order_num: 9, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 310, name: 'คำนวณค่างวด', code: 'SALES_CALCULATE', path: '/sales/calculate', icon: 'TbLayoutGrid', order_num: 10, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 311, name: 'ประวัติการขาย', code: 'SALES_HISTORY', path: '/sales/history', icon: 'TbLayoutGrid', order_num: 11, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 312, name: 'รายงานการขาย', code: 'SALES_REPORT', path: '/sales/report', icon: 'TbLayoutGrid', order_num: 12, parent_id: 3, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 4,
    name: 'ระบบคลังสินค้า',
    code: 'STOCK',
    path: '/stock/receive',
    icon: 'Warehouse',
    order_num: 4,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 400, name: 'แดชบอร์ด', code: 'STOCK_DASHBOARD', path: '/stock/dashboard', icon: 'TbLayoutGrid', order_num: 1, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 401, name: 'รับรถเข้าคลัง', code: 'STOCK_RECEIVE', path: '/stock/receive', icon: 'TbLayoutGrid', order_num: 2, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 402, name: 'บันทึกต้นทุน', code: 'STOCK_COST', path: '/stock/cost', icon: 'TbLayoutGrid', order_num: 3, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 403, name: 'ส่งซ่อมรถ', code: 'STOCK_REPAIR', path: '/stock/repair', icon: 'TbLayoutGrid', order_num: 4, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 404, name: 'โอนย้ายรถ', code: 'STOCK_TRANSFER', path: '/stock/transfer', icon: 'TbLayoutGrid', order_num: 5, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 405, name: 'แก้ไขข้อมูลรถ', code: 'STOCK_VEHICLE_EDIT', path: '/stock/vehicle-edit/detail', icon: 'TbLayoutGrid', order_num: 6, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 410, name: 'สลับรถ', code: 'STOCK_VEHICLE_SHIFT', path: '/stock/vehicle-shift', icon: 'TbLayoutGrid', order_num: 7, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 406, name: 'เรียกคืนจากสาขา', code: 'STOCK_RECALL', path: '/stock/recall', icon: 'TbLayoutGrid', order_num: 8, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 407, name: 'รายงานคลังสินค้า', code: 'STOCK_REPORT', path: '/stock/report', icon: 'TbLayoutGrid', order_num: 9, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 408, name: 'ของแถม/อุปกรณ์', code: 'STOCK_EXTRAS', path: '/stock/extras', icon: 'TbLayoutGrid', order_num: 10, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 409, name: 'สอบถามข้อมูลรถ', code: 'STOCK_INQUIRY', path: '/stock/inquiry', icon: 'TbLayoutGrid', order_num: 11, parent_id: 4, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 5,
    name: 'ระบบการเงิน',
    code: 'FINANCE',
    path: '/finance/payment',
    icon: 'DollarSign',
    order_num: 5,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      {
        id: 501,
        name: 'บันทึกการรับชำระ',
        code: 'FINANCE_PAYMENT_RECORD',
        path: '#',
        icon: 'TbLayoutGrid',
        order_num: 1,
        parent_id: 5,
        module_level: 2,
        show_in_navbar: true,
        is_active: true,
        permissions: defaultBypassPermissions,
        children: [
          { id: 50101, name: 'บันทึกยอดยกมาเครื่อง Cashier', code: 'FINANCE_CASHIER_OPEN', path: '/finance/cashier-opening-balance', icon: 'TbLayoutGrid', order_num: 1, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50102, name: 'บันทึกการรับชำระ', code: 'FINANCE_PAYMENT', path: '/finance/payment', icon: 'TbLayoutGrid', order_num: 2, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50103, name: 'บันทึกใบแจ้งหนี้ค่างวด Bill Collector', code: 'FINANCE_BC_INVOICE', path: '/finance/bill-collector-invoice', icon: 'TbLayoutGrid', order_num: 3, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50104, name: 'บันทึกการรับชำระเงินตาม Bill Collector', code: 'FINANCE_BC_PAYMENT', path: '/finance/bill-collector-payment', icon: 'TbLayoutGrid', order_num: 4, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50105, name: 'บันทึกปิดรอบเงินเพื่อ Pay In', code: 'FINANCE_PAY_IN', path: '/finance/pay-in-close', icon: 'TbLayoutGrid', order_num: 5, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50106, name: 'ยกเลิกการรับค่างวด/ตัดสด', code: 'FINANCE_CANCEL_INST', path: '/finance/cancel-installment', icon: 'TbLayoutGrid', order_num: 6, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50107, name: 'ปรับปรุงงวดที่ขาด', code: 'FINANCE_ADJ_MISS', path: '/finance/adjust-missing-installment', icon: 'TbLayoutGrid', order_num: 8, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50108, name: 'ปรับปรุงเช็คผ่าน กรณีมาจากการโอนข้อมูล', code: 'FINANCE_ADJ_CHEQUE', path: '/finance/adjust-cleared-cheque', icon: 'TbLayoutGrid', order_num: 9, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
          { id: 50109, name: 'พิมพ์ซ้ำเอกสารการรับเงิน', code: 'FINANCE_REPRINT', path: '/finance/reprint-receipt', icon: 'TbLayoutGrid', order_num: 10, parent_id: 501, module_level: 3, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
        ],
      },
    ],
  },
  {
    id: 6,
    name: 'ระบบสอบถามข้อมูล',
    code: 'INQUIRY',
    path: '/inquiry',
    icon: 'Search',
    order_num: 6,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 601, name: 'Inquiry Dashboard', code: 'INQUIRY_DASHBOARD', path: '/inquiry-dashboard', icon: 'TbLayoutGrid', order_num: 1, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 602, name: 'Inquiry conditions', code: 'INQUIRY_CONDITIONS', path: '/inquiry', icon: 'TbLayoutGrid', order_num: 2, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 603, name: 'By Receiving Date', code: 'INQUIRY_BY_RECEIVING_DATE', path: '/inquiry/by-receiving-date', icon: 'TbLayoutGrid', order_num: 3, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 604, name: 'Stock On Date', code: 'INQUIRY_STOCK_ON_DATE', path: '/inquiry/stock-on-date', icon: 'TbLayoutGrid', order_num: 4, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 605, name: 'Vehicle Stock', code: 'INQUIRY_VEHICLE_STOCK', path: '/inquiry/vehicle-stock', icon: 'TbLayoutGrid', order_num: 5, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 606, name: 'Sellable Stock', code: 'INQUIRY_SELLABLE_STOCK', path: '/inquiry/sellable-stock', icon: 'TbLayoutGrid', order_num: 6, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 607, name: 'In Transit', code: 'INQUIRY_IN_TRANSIT', path: '/inquiry/in-transit', icon: 'TbLayoutGrid', order_num: 7, parent_id: 6, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 7,
    name: 'ระบบของแถม',
    code: 'PREMIUMS',
    path: '/premiums/receive',
    icon: 'Gift',
    order_num: 7,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 701, name: 'รับเข้าของแถม', code: 'PREMIUMS_RECEIVE', path: '/premiums/receive', icon: 'TbLayoutGrid', order_num: 1, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 702, name: 'โอนย้ายของแถม', code: 'PREMIUMS_TRANSFER', path: '/premiums/transfer', icon: 'TbLayoutGrid', order_num: 2, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 703, name: 'ของแถมระหว่างทาง', code: 'PREMIUMS_IN_TRANSIT', path: '/premiums/in-transit', icon: 'TbLayoutGrid', order_num: 3, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 704, name: 'คืน/เปลี่ยนของแถม', code: 'PREMIUMS_RETURN_EXCHANGE', path: '/premiums/return-exchange', icon: 'TbLayoutGrid', order_num: 4, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 705, name: 'คืนของแถมผู้จำหน่าย', code: 'PREMIUMS_RETURN_VENDOR', path: '/premiums/return-vendor', icon: 'TbLayoutGrid', order_num: 5, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 706, name: 'ปรับปรุงยอดของแถม', code: 'PREMIUMS_ADJUSTMENT', path: '/premiums/adjustment', icon: 'TbLayoutGrid', order_num: 6, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 707, name: 'เบิกของแถม', code: 'PREMIUMS_WITHDRAWAL', path: '/premiums/withdrawal', icon: 'TbLayoutGrid', order_num: 7, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 708, name: 'ค้างจ่ายของแถม', code: 'PREMIUMS_BACKLOG', path: '/premiums/backlog', icon: 'TbLayoutGrid', order_num: 8, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 709, name: 'ค่าเสื่อมของแถม', code: 'PREMIUMS_DEPRECIATION', path: '/premiums/depreciation', icon: 'TbLayoutGrid', order_num: 9, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 710, name: 'ปรับปรุงราคา', code: 'PREMIUMS_PRICE_UPDATE', path: '/premiums/price-update', icon: 'TbLayoutGrid', order_num: 10, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 711, name: 'จัดการโปรโมชั่น', code: 'PREMIUMS_PROMOTIONS', path: '/premiums/promotions', icon: 'TbLayoutGrid', order_num: 11, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 712, name: 'รายงานของแถม', code: 'PREMIUMS_REPORTS', path: '/premiums/reports', icon: 'TbLayoutGrid', order_num: 12, parent_id: 7, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 8,
    name: 'ตั้งค่าระบบ',
    code: 'PARAMETERS',
    path: '/parameters/setup-product/product-type',
    icon: 'Settings',
    order_num: 8,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 801, name: 'ตั้งค่าสินค้า', code: 'PARAM_PRODUCT', path: '/parameters/setup-product/product-type', icon: 'TbLayoutGrid', order_num: 1, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 802, name: 'ตั้งค่าบริษัท', code: 'PARAM_COMPANY', path: '/parameters/setup-company/insurance-companies', icon: 'TbLayoutGrid', order_num: 2, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 803, name: 'ตั้งค่าการเงิน', code: 'PARAM_FINANCE', path: '/parameters/setup-finance/payment-type', icon: 'TbLayoutGrid', order_num: 3, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 804, name: 'ตั้งค่าองค์กร', code: 'PARAM_ORG', path: '/parameters/setup-organization/branch', icon: 'TbLayoutGrid', order_num: 4, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 805, name: 'ตั้งค่าระบบ Scoring', code: 'PARAM_SCORING', path: '/parameters/setup-scoring/careers', icon: 'TbLayoutGrid', order_num: 5, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 806, name: 'ตั้งค่าการขาย', code: 'PARAM_SELL', path: '/parameters/setup-sell/customer-profile', icon: 'TbLayoutGrid', order_num: 6, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 807, name: 'เหตุผลการปฏิเสธ', code: 'PARAM_REJECT_REASON', path: '/parameters/setup-rejection-reasons', icon: 'TbLayoutGrid', order_num: 7, parent_id: 8, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 9,
    name: 'จัดการสิทธิ์ใช้งาน',
    code: 'RBAC',
    path: '/rbac',
    icon: 'Shield',
    order_num: 9,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 901, name: 'ภาพรวมระบบสิทธิ์', code: 'RBAC_OVERVIEW', path: '/rbac', icon: 'TbLayoutGrid', order_num: 1, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 902, name: 'จัดการผู้ใช้งาน', code: 'RBAC_ACCOUNTS', path: '/accounts', icon: 'TbLayoutGrid', order_num: 2, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 903, name: 'จัดการกลุ่มสิทธิ์', code: 'RBAC_PERMISSIONS', path: '/permissions', icon: 'TbLayoutGrid', order_num: 3, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 904, name: 'จัดการเมนู', code: 'RBAC_MENUS', path: '/rbac/menus', icon: 'TbLayoutGrid', order_num: 4, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 905, name: 'จัดการเมนูและโมดูล', code: 'RBAC_MENU_MGMT', path: '/menu-management', icon: 'TbLayoutGrid', order_num: 5, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 906, name: 'จัดการเส้นทาง/สิทธิ์', code: 'RBAC_ROUTE_POLICIES', path: '/route-policies', icon: 'TbLayoutGrid', order_num: 6, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 907, name: 'ตรวจสอบระบบ API', code: 'RBAC_SYSTEM_OPERATIONS', path: '/system-operations', icon: 'TbLayoutGrid', order_num: 7, parent_id: 9, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
  {
    id: 10,
    name: 'ตรวจสอบระบบ',
    code: 'SYSTEM_MONITOR',
    path: '/system-status/modules',
    icon: 'Activity',
    order_num: 10,
    parent_id: null,
    module_level: 1,
    show_in_navbar: true,
    is_active: true,
    permissions: defaultBypassPermissions,
    children: [
      { id: 1001, name: 'สถานะโมดูล', code: 'MONITOR_HEALTH', path: '/system-status/modules', icon: 'TbLayoutGrid', order_num: 1, parent_id: 10, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
      { id: 1002, name: 'ประวัติการใช้งาน (Logs)', code: 'MONITOR_LOGS', path: '/system-status/audit-logs', icon: 'TbLayoutGrid', order_num: 2, parent_id: 10, module_level: 2, show_in_navbar: true, is_active: true, permissions: defaultBypassPermissions },
    ],
  },
];
