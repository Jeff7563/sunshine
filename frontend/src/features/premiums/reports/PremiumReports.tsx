/**
 * หน้า "รวบรวมคอมโพเนนต์รายงานพรีเมียม" (Premium Reports Hub)
 * ทำหน้าที่รวบรวมและส่งออก (Export) คอมโพเนนต์รายงานประเภทต่างๆ ในระบบพรีเมียมและอะไหล่
 * คุณสมบัติหลัก:
 * 1. รวบรวมรายงานหลัก เช่น การรับเข้า (Receive), สินค้าคงเหลือ (Stock Balance) และความเคลื่อนไหว (Movement)
 * 2. ใช้ระบบการกำหนดค่ารายงาน (Report Definitions) เพื่อดึงข้อมูลหัวข้อและคำอธิบายรายงานแบบไดนามิก
 * 3. เป็นจุดศูนย์กลางในการเชื่อมโยงหน้าจอรายงานย่อยกับเทมเพลต PremiumReportPage
 * 4. รองรับรายงานวิเคราะห์เชิงลึก เช่น สินค้าไม่เคลื่อนไหว (Non-moving) และผลการใช้โปรโมชัน (Promotion Performance)
 * 5. จัดการการส่งผ่าน Props และ Configuration ไปยังคอมโพเนนต์รายงานที่เกี่ยวข้อง
 */
import PremiumReportPage from './PremiumReportPage';
import ReceiveReport from './receive/ReceiveReportPage';
import StockBalanceReport from './stock-balance/StockBalanceReportPage';
import MovementReport from './movement/MovementReportPage';
import NonMovingReport from './non-moving/NonMovingReportPage';
import TransferReport from './transfer/TransferReportPage';
import MovementSummaryReport from './movement-summary/MovementSummaryReportPage';
import GiveawayTradeReport from './giveaway-trade/GiveawayTradeReportPage';
import GiveawaySalesReport from './giveaway-sales/GiveawaySalesReportPage';
import ReturnExchangeReport from './return-exchange/ReturnExchangeReportPage';
import AdjustmentReport from './adjustment/AdjustmentReportPage';
import PromotionPerformanceReport from './promotion-performance/PromotionPerformanceReportPage';
import { findPremiumReportByPath } from './reportDefinitions';

const getReportConfig = (path: string) => {
    const report = findPremiumReportByPath(path);

    if (!report) {
        return {
            title: 'รายงาน',
            description: 'ไม่พบการกำหนดค่ารายงาน',
            type: 'general' as const,
        };
    }

    return {
        title: report.title,
        description: report.description,
        type: report.type,
    };
};

// --- 1. รายงานการรับเข้า (Goods Receiving Report) ---
export const ReceiveReportPage = () => (
    <ReceiveReport />
);

// --- 2. รายงานสินค้าคงเหลือ (Inventory Balance) ---
export const StockBalanceReportPage = () => (
    <StockBalanceReport />
);

// --- 3. รายงานสต็อกการเคลื่อนไหว (Stock Movement/Card) ---
export const MovementReportPage = () => (
    <MovementReport />
);

// --- 4. รายงานการโอนย้าย (Transfer Report) ---
export const TransferReportPage = () => (
    <TransferReport />
);

// --- 5. รายงานการขายสินค้ารายตัว (Individual Sales Report) ---
export const GiveawaySalesReportPage = () => (
    <GiveawaySalesReport />
);

export const ReturnExchangeReportPage = () => (
    <ReturnExchangeReport />
);

export const AdjustmentReportPage = () => (
    <AdjustmentReport />
);

// --- 6. รายงานสินค้าที่ไม่เคลื่อนไหว (Non-moving/Aging) ---
export const NonMovingReportPage = () => (
    <NonMovingReport />
);

export const GiveawayTradeReportPage = () => (
    <GiveawayTradeReport />
);

export const PromotionPerformanceReportPage = () => (
    <PromotionPerformanceReport />
);

export const MovementSummaryReportPage = () => (
    <MovementSummaryReport />
);
