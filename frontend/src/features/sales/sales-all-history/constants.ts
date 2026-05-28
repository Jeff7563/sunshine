import {
  TbBuildingBank,
  TbCash,
  TbReportMoney,
  TbUsersGroup,
} from 'react-icons/tb';
import type { SalesCategory, SalesCategoryCard } from './types';

export const CATEGORY_CARDS: SalesCategoryCard[] = [
  {
    key: 'cash',
    label: 'ทั้งหมด',
    title: 'ขายสด',
    icon: TbCash,
    description: 'รายการขายสดทั้งหมด พร้อมตรวจสอบยอดเงินรับทันที',
  },
  {
    key: 'finance',
    label: 'ทั้งหมด',
    title: 'ขายไฟแนนซ์',
    icon: TbBuildingBank,
    description: 'รายการขายผ่านสถาบันการเงิน และสถานะอนุมัติสินเชื่อ',
  },
  {
    key: 'hire_purchase',
    label: 'ทั้งหมด',
    title: 'ขายผ่อนเช่าซื้อ',
    icon: TbReportMoney,
    description: 'รายการขายผ่อนเช่าซื้อสำหรับติดตามสัญญาระยะยาว',
  },
  {
    key: 'wholesale',
    label: 'ทั้งหมด',
    title: 'ขายส่งเอเยนต์',
    icon: TbUsersGroup,
    description: 'รายการขายส่งและขายเอเยนต์แบบล็อตเพื่อกระจายสินค้า',
  },
];

export const categoryTextMap: Record<SalesCategory, string> = {
  cash: 'ขายสด',
  finance: 'ขายไฟแนนซ์',
  hire_purchase: 'ขายผ่อนเช่าซื้อ',
  wholesale: 'ขายส่งเอเยนต์',
};
