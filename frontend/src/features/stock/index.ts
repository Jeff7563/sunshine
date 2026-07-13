// Stock module entry point - v2
export { StockLayout } from './layout';
export { default as StockDashboardPage } from './stock-dashboard/pages/StockDashboardPage';
export { VehicleEditDetailPage, VehicleEditChassisPage, StockExtrasHubPage } from './pd/stock-extras';
export { StockReceivePage, RetroactiveTaxInvoicePage, ReceiveHistoryPage } from './pd/stock-receive';
export { StockCostPage } from './pd/stock-cost';
export { PartsStockPage } from './st/parts-stock';
export { StockRepairPage, RepairHistoryPage } from './st/stock-repair';
export { StockTransferPage, TransferWarehousePage, TransferReceivingPage, TransferHistoryPage, TransferImportPage, TransferReportCheckPage, TransferReportAccountPage, TransferApprovalPage, TransferInquiryPage } from './tf/stock-transfer';
export { default as VehicleShiftPage } from './tf/stock-transfer/pages/VehicleShiftPage';
export {
  ReportReceiveTransferPage,
  ReportTransferByChassisPage,
  ReportTransferWarehousePage,
  ReportInTransitPage,
  ReportReceiveCostPage,
  ReportInventoryPage,
  ReportReceiveSummaryPage,
  ReportReceiveExcelPage,
  ReportInventoryExcelPage,
  ReportTransferExcelPage,
  StockReportHubPage,
  ReportCancelLogPage
} from './st/stock-report';
export { RecallHQPage } from './tf/stock-recall';

// Shared types re-exported for cross-module use
export type { BranchItem, BranchFormData, WarehouseItem, WarehouseFormData } from '@/regionAPI/st/st_stock_shared/types';
