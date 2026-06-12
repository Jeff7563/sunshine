import type { NavigateFunction } from 'react-router-dom';
import {
    TbArrowsRightLeft,
    TbBuildingWarehouse,
    TbClipboardList,
    TbFileExport,
    TbShoppingCart,
    TbTruckReturn,
    TbAdjustments,
} from 'react-icons/tb';
import { TbTruckDelivery } from 'react-icons/tb';
import { syncGiftSpareHubToUrl, type GiftSpareHubView } from '../../giftSpareHubView';

export type GiftSpareDashboardAction = {
    label: string;
    icon: typeof TbBuildingWarehouse;
    desc: string;
    path?: string;
    view?: 'track-order' | 'warehouse-status' | 'adjustment';
};

/** รวม logic ปุ่มบันทึกด่วน: มุมมองในหน้าเดียวกัน vs ไป route อื่น */
export function applyGiftSpareQuickAction(
    action: GiftSpareDashboardAction,
    ctx: {
        navigate: NavigateFunction;
        setHubView: (view: GiftSpareHubView) => void;
        setSearchParams: (params: Record<string, string> | URLSearchParams, options?: { replace?: boolean }) => void;
    }
): void {
    if (action.view) {
        syncGiftSpareHubToUrl(ctx.setHubView, ctx.setSearchParams, action.view);
        return;
    }
    if (action.path) {
        ctx.navigate(action.path);
    }
}

export const GIFT_SPARE_DASHBOARD_ACTIONS: GiftSpareDashboardAction[] = [
    { label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, desc: 'บันทึกรับของแถมใหม่เข้าสู่คลัง', path: '/premiums/receive' },
    { label: 'ขายสินค้าหน้าร้าน', icon: TbShoppingCart, desc: 'ขายปลีกตัดสต๊อกทันที', path: '/premiums/sales' },
        { label: 'บันทึกจ่ายค้างของแถม', icon: TbTruckDelivery, desc: 'บันทึกการจ่ายของแถมที่ค้างอยู่', path: '/premiums/backlog' },
    { label: 'ติดตามใบสั่งซื้อ', icon: TbClipboardList, desc: 'ตรวจสอบสถานะการสั่งซื้อและกำหนดรับของ', view: 'track-order' },
    { label: 'เบิกสินค้า (Picking Slip)', icon: TbFileExport, desc: 'จ่ายของตามสัญญา/Port', path: '/premiums/withdrawal' },
    { label: 'ส่งคืนผู้จำหน่าย', icon: TbTruckReturn, desc: 'บันทึกส่งของคืน Vendor', path: '/premiums/return-vendor' },
    { label: 'รับคืน/เปลี่ยนสินค้า', icon: TbArrowsRightLeft, desc: 'บันทึกรับคืนหรือเปลี่ยนสินค้า', path: '/premiums/return-exchange' },
    { label: 'บันทึกปรับปรุงสต็อก', icon: TbAdjustments, desc: 'ปรับยอดเพิ่ม/ลด สินค้าสูญหายหรือชำรุด', view: 'adjustment' },
    { label: 'สถานะคลังสินค้าทั้งหมด', icon: TbBuildingWarehouse, desc: 'ตรวจสอบสถานะและรายการสินค้าในแต่ละคลัง', view: 'warehouse-status' },
];
