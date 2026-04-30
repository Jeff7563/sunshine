/**
 * รวมหน้าจอรายงานต่างๆ ของระบบของแถม
 * ทำหน้าที่รวบรวมและส่งออกคอมโพเนนต์รายงานประเภทต่างๆ เช่น รายงานรับเข้า, สินค้าคงเหลือ, การโอนย้าย ฯลฯ
 */
import PremiumReportPage from './PremiumReportPage';
import InventoryBalanceReport from './InventoryBalanceReport';
import MovementReport from './MovementReport';
import ReceivingReport from './ReceivingReport';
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

export const ReceiveReportPage = () => (
    <ReceivingReport />
);

export const StockBalanceReportPage = () => (
    <InventoryBalanceReport />
);

export const MovementReportPage = () => (
    <MovementReport />
);

export const TransferReportPage = () => (
    <PremiumReportPage {...getReportConfig('transfer')} />
);

export const GiveawaySalesReportPage = () => (
    <PremiumReportPage {...getReportConfig('giveaway-sales')} />
);

export const ReturnExchangeReportPage = () => (
    <PremiumReportPage {...getReportConfig('return-exchange')} />
);

export const AdjustmentReportPage = () => (
    <PremiumReportPage {...getReportConfig('adjustment')} />
);

export const NonMovingReportPage = () => (
    <PremiumReportPage {...getReportConfig('non-moving')} />
);

export const GiveawayTradeReportPage = () => (
    <PremiumReportPage {...getReportConfig('giveaway-trade')} />
);

export const PromotionPerformanceReportPage = () => (
    <PremiumReportPage {...getReportConfig('promotion-performance')} />
);
