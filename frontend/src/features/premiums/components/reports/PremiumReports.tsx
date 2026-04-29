/**
 * รวมหน้าจอรายงานต่างๆ ของระบบของแถม
 * ทำหน้าที่รวบรวมและส่งออกคอมโพเนนต์รายงานประเภทต่างๆ เช่น รายงานรับเข้า, สินค้าคงเหลือ, การโอนย้าย ฯลฯ
 */
import PremiumReportPage from './PremiumReportPage';
import InventoryBalanceReport from './InventoryBalanceReport';
import MovementReport from './MovementReport';
import ReceivingReport from './ReceivingReport';

// --- 1. รายงานการรับเข้า (Goods Receiving Report) ---
export const ReceiveReportPage = () => (
    <ReceivingReport />
);

// --- 2. รายงานสินค้าคงเหลือ (Inventory Balance) ---
export const StockBalanceReportPage = () => (
    <InventoryBalanceReport />
);

// --- 3. รายงานสต็อกการเคลื่อนไหว (Stock Movement/Card) ---
export const MovementReportPage = () => (
    <MovementReport />
);

// --- 4. รายงานการโอนย้าย (Transfer Report) ---
export const TransferReportPage = () => (
    <PremiumReportPage 
        title="รายงานการโอนย้าย" 
        description="ตรวจสอบประวัติการโอนย้ายสินค้าระหว่างคลังและสาขา" 
    />
);

// --- 5. รายงานขายแถม (Giveaway Sales Analysis) ---
export const GiveawaySalesReportPage = () => (
    <PremiumReportPage 
        title="รายงานขายแถม" 
        description="สรุปรายการของแถมที่จ่ายออกพร้อมการขายรถ" 
        type="sales"
    />
);

export const ReturnExchangeReportPage = () => (
    <PremiumReportPage 
        title="รายงานคืน/เปลี่ยนสินค้า" 
        description="ตรวจสอบรายการสินค้าที่มีการคืนหรือเปลี่ยนทดแทน" 
    />
);

export const AdjustmentReportPage = () => (
    <PremiumReportPage 
        title="รายงานการปรับปรุงสต๊อก" 
        description="ตรวจสอบรายการที่มีการปรับปรุงยอดสต๊อก (เพิ่ม/ลด)" 
    />
);

// --- 6. รายงานสินค้าที่ไม่เคลื่อนไหว (Non-moving/Aging) ---
export const NonMovingReportPage = () => (
    <PremiumReportPage 
        title="รายงานสินค้าที่ไม่เคลื่อนไหว" 
        description="ตรวจสอบรายการสินค้าที่ไม่มีการเคลื่อนไหวตั้งแต่ 1 เดือนเป็นต้นไป" 
        type="non-moving"
    />
);

export const GiveawayTradeReportPage = () => (
    <PremiumReportPage 
        title="รายงานการค้าของแถม" 
        description="ตรวจสอบรายการตัดค้างและประวัติการค้าของแถม" 
    />
);

export const PromotionPerformanceReportPage = () => (
    <PremiumReportPage 
        title="รายงานผลโปรโมชัน" 
        description="วิเคราะห์ประสิทธิภาพและยอดขายจากโปรโมชันต่างๆ" 
    />
);
