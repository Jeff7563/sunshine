// Stock module entry point - v2
export { StockLayout } from './layout';
export { StockExtrasDashboard, VehicleEditDetailPage, VehicleEditChassisPage, ReportCancelLogPage, StockDesignSystemPage, StockDesignStandardV4 } from './extras';
export { StockReceivePage, RetroactiveTaxInvoicePage } from './stock-receive';
export { StockCostPage, CostSummaryPage } from './stock-cost';
export { StockRepairPage, RepairHistoryPage } from './stock-repair';
export { StockTransferPage, TransferWarehousePage, TransferReceivingPage, TransferHistoryPage, TransferImportPage, TransferReportCheckPage, TransferReportAccountPage, TransferApprovalPage } from './stock-transfer';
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
} from './stock-report';
export { StockInquiryPage } from './stock-inquiry';
export { StockBranchPage } from './stock-branch';
export { StockWarehousePage } from './stock-warehouse';
export { RecallHQPage } from './stock-recall';

// Shared types re-exported for cross-module use
export type { BranchItem, BranchFormData, WarehouseItem, WarehouseFormData } from './types';
