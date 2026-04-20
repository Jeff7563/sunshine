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
        key: 'transfer-receive',
        title: 'โอนย้าย / รับโอน',
        description: 'ทำใบโอนสินค้า, ติดตามสถานะระหว่างทาง และบันทึกรับโอนเข้าคลังปลายทาง',
        tags: ['โอนย้าย', 'รับโอน', 'ระหว่างทาง'],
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

export const hMeterGiftFeatures: string[] = [
    'บันทึกรับสินค้า / รับตามใบกำกับ / import Excel',
    'บันทึกที่จัด',
    'ล็อกคลังได้',
    'โอนย้าย / รับโอน',
    'โอนย้ายระหว่างสาขาได้',
    'สอบถามสินค้าระหว่างทาง / Export',
    'สต็อกคงเหลือ',
    'ปรับปรุงสต็อกคงเหลือ / เพิ่ม - ลดได้',
    'บันทึกขายสินค้า / ตัดขายหน้าร้าน',
    'บันทึกคืนสินค้า / ขาย + แถม',
    'บันทึกเปลี่ยนของแถม',
    'บันทึกคืนของผู้จำหน่าย / กรณีของมีปัญหา',
];

export const hMeterGiftReports: string[] = [
    'รายงานรับเข้า',
    'รายงานสินค้าคงเหลือ',
    'รายงานการเคลื่อนไหว',
    'รายงานการโอนย้าย',
    'รายงานยกเลิก',
    'รายงานบันทึกคืน / เปลี่ยน',
    'รายงานการปรับปรุง',
    'รายงานไม่เคลื่อนไหว',
];
