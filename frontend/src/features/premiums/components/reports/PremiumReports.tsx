/**
 * รวมหน้าจอรายงานต่างๆ ของระบบของแถม
 * ทำหน้าที่รวบรวมและส่งออกคอมโพเนนต์รายงานประเภทต่างๆ เช่น รายงานรับเข้า, สินค้าคงเหลือ, การโอนย้าย ฯลฯ
 */
import PremiumReportPage from './PremiumReportPage';

export const ReceiveReportPage = () => (
    <PremiumReportPage 
        title="รายงานรับเข้าของแถม/อะไหล่" 
        description="ตรวจสอบประวัติการรับสินค้าเข้าสต๊อกทั้งหมด" 
    />
);

export const StockBalanceReportPage = () => (
    <PremiumReportPage 
        title="รายงานสินค้าคงเหลือ" 
        description="สรุปยอดคงเหลือของแถมและอะไหล่ ณ ปัจจุบัน แยกตามคลังและสาขา" 
    />
);

export const MovementReportPage = () => (
    <PremiumReportPage 
        title="รายงานการเคลื่อนไหวสินค้า" 
        description="ตรวจสอบประวัติการ เข้า-ออก ของสินค้าทุกรายการ" 
    />
);

export const TransferReportPage = () => (
    <PremiumReportPage 
        title="รายงานการโอนย้าย" 
        description="ตรวจสอบประวัติการโอนย้ายสินค้าระหว่างคลังและสาขา" 
    />
);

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
