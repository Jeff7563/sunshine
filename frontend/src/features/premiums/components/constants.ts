import {
    TbArchive,
    TbReportAnalytics,
    TbShoppingCart,
    TbTrendingDown,
} from 'react-icons/tb';
import type { StockMenu } from './types';

export const stockMenus: StockMenu[] = [
    {
        key: 'sell-gifts',
        title: 'ขายของแถม',
        description: 'บันทึกรายการจ่ายของแถมและอะไหล่ พร้อมตรวจยอดคงเหลือทันที',
        tags: ['ขาย', 'ตัดสต๊อก', 'ของแถม'],
        icon: TbShoppingCart,
    },
    {
        key: 'pending-allocation',
        title: 'จัดของค้าง',
        description: 'ติดตามรายการที่ยังไม่จัดของ และจัดคิวงานให้พร้อมส่งมอบ',
        tags: ['ของค้าง', 'รอของเข้า', 'ส่งมอบ'],
        icon: TbArchive,
    },
    {
        key: 'reports',
        title: 'รายงานภาพรวม',
        description: 'สรุปการเคลื่อนไหว, ของแถมค้าง, สินค้าไม่เคลื่อนไหว และข้อมูลสัญญา/พอร์ต',
        tags: ['รายงาน', 'ค้าง', 'พอร์ต'],
        icon: TbReportAnalytics,
    },
    {
        key: 'non-moving',
        title: 'สินค้าคงค้างคลังไม่เคลื่อนไหว',
        description: 'ตรวจจับสินค้าที่ไม่มีการเคลื่อนไหว เพื่อวางแผนระบายสต็อก',
        tags: ['ไม่เคลื่อนไหว', 'เร่งระบาย', 'คลังสินค้า'],
        icon: TbTrendingDown,
    },
];

export const fallbackMenu: StockMenu = stockMenus[0]!;

export const sectionClassName = 'rounded-3xl border border-zinc-900 bg-white p-6 shadow-sm';
