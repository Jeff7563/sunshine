import { TbArrowsRightLeft, TbBuildingWarehouse, TbFileExport, TbShoppingCart, TbTruckReturn, TbAdjustments } from 'react-icons/tb';

export type GiftSpareDashboardAction = {
    label: string;
    icon: typeof TbBuildingWarehouse;
    desc: string;
    path?: string;
    view?: 'track-order' | 'warehouse-status' | 'adjustment';
};

export const GIFT_SPARE_DASHBOARD_ACTIONS: GiftSpareDashboardAction[] = [
    { label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, desc: 'บันทึกรับของแถมใหม่เข้าสู่คลัง', path: '/premiums/receive' },
    { label: 'ขายสินค้าหน้าร้าน', icon: TbShoppingCart, desc: 'ขายปลีกตัดสต๊อกทันที', path: '/premiums/sales' },
    { label: 'ติดตามใบสั่งซื้อ', icon: TbShoppingCart, desc: 'ตรวจสอบสถานะการสั่งซื้อและกำหนดรับของ', view: 'track-order' },
    { label: 'เบิกสินค้า (Picking Slip)', icon: TbFileExport, desc: 'จ่ายของตามสัญญา/Port', path: '/premiums/withdrawal' },
    { label: 'ส่งคืนผู้จำหน่าย', icon: TbTruckReturn, desc: 'บันทึกส่งของคืน Vendor', path: '/premiums/return-vendor' },
    { label: 'รับคืน/เปลี่ยนสินค้า', icon: TbArrowsRightLeft, desc: 'บันทึกรับคืนหรือเปลี่ยนสินค้า', path: '/premiums/return-exchange' },
    { label: 'บันทึกปรับปรุงสต็อก', icon: TbAdjustments, desc: 'ปรับยอดเพิ่ม/ลด สินค้าสูญหายหรือชำรุด', view: 'adjustment' },
    { label: 'สถานะคลังสินค้าทั้งหมด', icon: TbBuildingWarehouse, desc: 'ตรวจสอบสถานะและรายการสินค้าในแต่ละคลัง', view: 'warehouse-status' },
];
