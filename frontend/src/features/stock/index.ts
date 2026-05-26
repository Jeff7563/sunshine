// Stock module entry point - v2
export { StockLayout } from './layout';
export { VehicleEditDetailPage, VehicleEditChassisPage, StockDesignStandardV4, StockExtrasHubPage } from './pd/stock-extras/pages';
export { StockReceivePage, RetroactiveTaxInvoicePage } from './pd/stock-receive';
export { StockCostPage } from './pd/stock-cost';
export { StockRepairPage, RepairHistoryPage } from './st/stock-repair';
export { StockTransferPage, TransferWarehousePage, TransferReceivingPage, TransferHistoryPage, TransferImportPage, TransferReportCheckPage, TransferReportAccountPage, TransferApprovalPage } from './tf/stock-transfer';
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
export type { BranchItem, BranchFormData, WarehouseItem, WarehouseFormData } from './types';
