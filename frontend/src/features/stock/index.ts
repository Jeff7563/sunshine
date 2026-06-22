// Stock module entry point - v2
export { StockLayout } from './layout';
export { default as StockDashboardPage } from './stock-dashboard/pages/StockDashboardPage';
export { VehicleEditDetailPage, VehicleEditChassisPage, StockDesignStandardV4, StockExtrasHubPage } from './pd/stock-extras/pages';
export { StockReceivePage, RetroactiveTaxInvoicePage, ReceiveHistoryPage } from './pd/stock-receive';
export { StockCostPage, CostHistoryPage } from './pd/stock-cost';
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

export { default as VehicleBalancePage } from './API-stock/vehicle-balance/pages/VehicleBalancePage';
export { default as VehicleMovementPage } from './API-stock/vehicle-movement/pages/VehicleMovementPage';
export { default as VehicleReceivePage } from './API-stock/vehicle-receive/pages/VehicleReceivePage';
export { default as VehicleTransferPage } from './API-stock/vehicle-transfer/pages/VehicleTransferPage';
export { default as WarehousePage } from './API-stock/warehouse-setup/pages/WarehousePage';
export { default as SparePartBalancePage } from './API-stock/spare-part-balance/pages/SparePartBalancePage';
export { default as AccessoryBalancePage } from './API-stock/accessory-balance/pages/AccessoryBalancePage';
export { default as SparePartMovementPage } from './API-stock/spare-part-movement/pages/SparePartMovementPage';
export { default as AccessoryMovementPage } from './API-stock/accessory-movement/pages/AccessoryMovementPage';

// Shared types re-exported for cross-module use
export type { BranchItem, BranchFormData, WarehouseItem, WarehouseFormData } from './types';
