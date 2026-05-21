// Stock module entry point - v2
export { StockLayout } from './layout';
export { StockExtrasDashboard, VehicleEditDetailPage, VehicleEditChassisPage, ReportCancelLogPage, StockDesignSystemPage, StockDesignStandardV4 } from './extras';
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
  StockReportHubPage
} from './st/stock-report';
export { StockInquiryPage } from './st/stock-inquiry';
export { RecallHQPage } from './tf/stock-recall';

// Shared types re-exported for cross-module use
export type { BranchItem, BranchFormData, WarehouseItem, WarehouseFormData } from './types';
