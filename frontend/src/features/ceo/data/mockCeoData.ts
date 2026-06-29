// Mock data สำหรับหน้า CEO Dashboard (ผู้บริหาร)
// TODO: เปลี่ยนมาดึงจาก backend API เมื่อพร้อม

export interface CeoKpi {
  key: string;
  label: string;
  value: number;
  unit: string;
  /** เปอร์เซ็นต์การเปลี่ยนแปลงเทียบเดือนก่อน (+/-) */
  changePct: number;
}

export interface CeoSalesTrendPoint {
  month: string;
  sales: number;   // ยอดขาย (บาท)
  target: number;  // เป้า (บาท)
}

export interface CeoBranchRank {
  rank: number;
  branch_name: string;
  sales: number;
  achievementPct: number; // % บรรลุเป้า
}

export interface CeoEmployeeRank {
  rank: number;
  employee_name: string;
  branch_name: string;
  sales: number;
  deals: number;
}

export interface CeoTopProduct {
  rank: number;
  product_name: string;
  qty: number;
  sales: number;
}

export interface CeoTopCustomer {
  rank: number;
  customer_name: string;
  orders: number;
  sales: number;
}

export const MOCK_KPIS: CeoKpi[] = [
  { key: 'sales',     label: 'ยอดขายรวม',        value: 48250000, unit: 'บาท',   changePct: 12.4 },
  { key: 'profit',    label: 'กำไรสุทธิ',         value: 9620000,  unit: 'บาท',   changePct: 8.1 },
  { key: 'customers', label: 'ลูกค้าใหม่',        value: 312,      unit: 'ราย',   changePct: 5.6 },
  { key: 'stock',     label: 'มูลค่าสต็อกคงเหลือ', value: 27400000, unit: 'บาท',   changePct: -3.2 },
];

export const MOCK_SALES_TREND: CeoSalesTrendPoint[] = [
  { month: 'ม.ค.', sales: 3200000, target: 3500000 },
  { month: 'ก.พ.', sales: 3800000, target: 3500000 },
  { month: 'มี.ค.', sales: 3500000, target: 3500000 },
  { month: 'เม.ย.', sales: 4100000, target: 4000000 },
  { month: 'พ.ค.', sales: 4600000, target: 4000000 },
  { month: 'มิ.ย.', sales: 4250000, target: 4500000 },
  { month: 'ก.ค.', sales: 4900000, target: 4500000 },
  { month: 'ส.ค.', sales: 5200000, target: 5000000 },
  { month: 'ก.ย.', sales: 4800000, target: 5000000 },
  { month: 'ต.ค.', sales: 5500000, target: 5500000 },
  { month: 'พ.ย.', sales: 6100000, target: 5500000 },
  { month: 'ธ.ค.', sales: 6800000, target: 6000000 },
];

export const MOCK_BRANCH_RANKS: CeoBranchRank[] = [
  { rank: 1, branch_name: 'สาขาสำนักงานใหญ่', sales: 14200000, achievementPct: 118 },
  { rank: 2, branch_name: 'สาขาเชียงใหม่',     sales: 9800000,  achievementPct: 104 },
  { rank: 3, branch_name: 'สาขาขอนแก่น',       sales: 8600000,  achievementPct: 97 },
  { rank: 4, branch_name: 'สาขาภูเก็ต',         sales: 7900000,  achievementPct: 92 },
  { rank: 5, branch_name: 'สาขาหาดใหญ่',       sales: 7750000,  achievementPct: 88 },
];

export const MOCK_EMPLOYEE_RANKS: CeoEmployeeRank[] = [
  { rank: 1, employee_name: 'สมชาย ใจดี',     branch_name: 'สำนักงานใหญ่', sales: 4200000, deals: 38 },
  { rank: 2, employee_name: 'สุดา รักงาน',     branch_name: 'เชียงใหม่',     sales: 3850000, deals: 34 },
  { rank: 3, employee_name: 'ประเสริฐ มั่งมี', branch_name: 'ขอนแก่น',      sales: 3600000, deals: 31 },
  { rank: 4, employee_name: 'วิภา ขยัน',       branch_name: 'ภูเก็ต',        sales: 3320000, deals: 29 },
  { rank: 5, employee_name: 'อนุชา ตั้งใจ',     branch_name: 'หาดใหญ่',      sales: 3100000, deals: 27 },
];

export const MOCK_TOP_PRODUCTS: CeoTopProduct[] = [
  { rank: 1, product_name: 'รถจักรยานยนต์ รุ่น A', qty: 420, sales: 12600000 },
  { rank: 2, product_name: 'รถจักรยานยนต์ รุ่น B', qty: 350, sales: 9450000 },
  { rank: 3, product_name: 'อะไหล่ชุด Premium',     qty: 1280, sales: 3840000 },
  { rank: 4, product_name: 'ประกันภัยชั้น 1',        qty: 610,  sales: 3050000 },
  { rank: 5, product_name: 'รถจักรยานยนต์ รุ่น C', qty: 190,  sales: 2660000 },
];

export const MOCK_TOP_CUSTOMERS: CeoTopCustomer[] = [
  { rank: 1, customer_name: 'บจก. รุ่งเรืองมอเตอร์', orders: 42, sales: 5400000 },
  { rank: 2, customer_name: 'หจก. ทรัพย์ทวีคูณ',     orders: 35, sales: 4100000 },
  { rank: 3, customer_name: 'นายสมบัติ มหาเศรษฐี',   orders: 28, sales: 3300000 },
  { rank: 4, customer_name: 'บจก. สยามขนส่ง',         orders: 24, sales: 2900000 },
  { rank: 5, customer_name: 'ร้านเจริญยานยนต์',       orders: 21, sales: 2450000 },
];
