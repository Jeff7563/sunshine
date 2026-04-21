// Main App Component
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth';
import { MainLayout, AuthLayout } from './layouts';
import Login from './features/auth/components/Login';
import { Dashboard } from './features/dashboard';
import { MotorcycleList } from './features/motorcycles';
import { ProductsBasicInfoMockupPage, SalesBasicInfoMockupPage } from './features/mockups';
import { GiftPartsStockPage } from './features/premiums';
import { PermissionManagement } from './features/permissions';
import ParametersPage from './features/parameters/pages/ParametersPage';
import ProductSetup from './features/parameters/setup-product/product-type/pages/ProductSetup';
import BrandSetup from './features/parameters/setup-product/product-brand/pages/BrandSetup';
import ModelSetup from './features/parameters/setup-product/product-model/pages/ModelSetup';
import StyleSetup from './features/parameters/setup-product/product-style/pages/StyleSetup';
import ColorSetup from './features/parameters/setup-product/product-color/pages/ColorSetup';
import SizeSetup from './features/parameters/setup-product/product-size/pages/SizeSetup';
import PriceSetup from './features/parameters/setup-product/product-price/pages/PriceSetup';
import InsuranceSetup from './features/parameters/setup-company/insurance-companies/pages/InsuranceSetup';
import FinanceSetup from './features/parameters/setup-company/finance-companies/pages/FinanceSetup';
import CreditorProfileSetup from './features/parameters/setup-company/creditor-profiles/pages/CreditorProfileSetup';
import NamePrefixSetup from './features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup';
import CustomerGroupSetup from './features/parameters/setup-company/customer-groups/pages/CustomerGroupSetup';
import CustomerGradeSetup from './features/parameters/setup-company/customer-grades/pages/CustomerGradeSetup';
import BranchSetup from './features/parameters/setup-branch/pages/BranchSetup';
import WarehouseSetup from './features/parameters/setup-warehouse/pages/WarehouseSetup';
import { MenuManagement } from './features/menu';
import { Administration } from './features/administration';
import { AccountManagement } from './features/accounts';
import {
  StockLayout,
  StockReceivePage,
  ReceiveHistoryPage,
  StockCostPage,
  CostSummaryPage,
  StockRepairPage,
  RepairHistoryPage,
  StockTransferPage,
  TransferHistoryPage,
  TransferImportPage,
  TransferReportCheckPage,
  TransferReportAccountPage,
  StockInquiryPage,
 
} from './features/stock';
import { ReportInTransitPage, ReportReceiveTransferPage, ReportTransferByChassisPage, ReportTransferWarehousePage } from './features/stock/stock-report';
import { InquiryByConditionsPage, InquiryByReceivingDatePage, StockOnDatePage, VehicleStockQueryPage, InquirySellableStockPage, InquiryInTransitPage } from './features/inquiry';
import TabNavigation from './features/inquiry/layout/TabNavigation';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes with AuthLayout */}
          <Route
            path="/login"
            element={
              <AuthLayout>
                <Login />
              </AuthLayout>
            }
          />

          {/* Protected Routes with MainLayout */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="motorcycles" element={<MotorcycleList />} />
            <Route path="parameters" element={<ParametersPage />}>
              <Route path="setup-product/product-type" element={<ProductSetup categoryLabel="ประเภทสินค้า" />} />
              <Route path="setup-product/brand" element={<BrandSetup />} />
              <Route path="setup-product/model" element={<ModelSetup />} />
              <Route path="setup-product/style" element={<StyleSetup />} />
              <Route path="setup-product/color" element={<ColorSetup />} />
              <Route path="setup-product/size" element={<SizeSetup />} />
              <Route path="setup-product/price" element={<PriceSetup />} />
              <Route path="setup-company/insurance-companies" element={<InsuranceSetup />} />
              <Route path="setup-company/finance-companies" element={<FinanceSetup />} />
              <Route path="setup-company/creditor-profiles" element={<CreditorProfileSetup />} />
              <Route path="setup-company/name-prefixes" element={<NamePrefixSetup />} />
              <Route path="setup-company/customer-groups" element={<CustomerGroupSetup />} />
              <Route path="setup-company/customer-grades" element={<CustomerGradeSetup />} />
              <Route path="setup-branch" element={<BranchSetup />} />
              <Route path="setup-warehouse" element={<WarehouseSetup />} />
              <Route index element={<Navigate to="/parameters/setup-product/product-type" replace />} />
            </Route>
            <Route path="permissions" element={<PermissionManagement />} />
            <Route path="menu-management" element={<MenuManagement />} />
            <Route path="administration" element={<Administration />} />
            <Route path="accounts" element={<AccountManagement />} />
            <Route path="setup-product" element={<ParametersPage />} />

            {/* Stock Management */}
            <Route path="stock" element={<StockLayout />}>
              <Route index element={<Navigate to="/stock/receive" replace />} />
              <Route path="receive" element={<StockReceivePage />} />
              <Route path="receive/history" element={<ReceiveHistoryPage />} />
              <Route path="cost" element={<StockCostPage />} />
              <Route path="cost/summary" element={<CostSummaryPage />} />
              <Route path="repair" element={<StockRepairPage />} />
              <Route path="repair/history" element={<RepairHistoryPage />} />
              <Route path="transfer" element={<StockTransferPage />} />
              <Route path="transfer/history" element={<TransferHistoryPage />} />
              <Route path="transfer/import" element={<TransferImportPage />} />
              <Route path="report/transfer-check" element={<TransferReportCheckPage />} />
              <Route path="report/transfer-account" element={<TransferReportAccountPage />} />
              <Route path="report/receive-transfer" element={<ReportReceiveTransferPage />} />
              <Route path="report/transfer-chassis" element={<ReportTransferByChassisPage />} />
              <Route path="report/transfer-warehouse" element={<ReportTransferWarehousePage />} />
              <Route path="report/in-transit" element={<ReportInTransitPage />} />
              <Route path="inquiry" element={<StockInquiryPage />} />
              {/* <Route path="warehouse" element={<StockWarehousePage />} /> */}
              {/* <Route path="branch" element={<StockBranchPage />} /> */}
            </Route>

            {/* Stock Management */}
            <Route path="stock" element={<StockLayout />}>
              <Route index element={<Navigate to="/stock/receive" replace />} />
              <Route path="receive" element={<StockReceivePage />} />
              <Route path="receive/history" element={<ReceiveHistoryPage />} />
              <Route path="cost" element={<StockCostPage />} />
              <Route path="cost/summary" element={<CostSummaryPage />} />
              <Route path="repair" element={<StockRepairPage />} />
              <Route path="repair/history" element={<RepairHistoryPage />} />
              <Route path="transfer" element={<StockTransferPage />} />
              <Route path="transfer/history" element={<TransferHistoryPage />} />
              <Route path="transfer/import" element={<TransferImportPage />} />
              <Route path="report/transfer-check" element={<TransferReportCheckPage />} />
              <Route path="report/transfer-account" element={<TransferReportAccountPage />} />
              <Route path="report/receive-transfer" element={<ReportReceiveTransferPage />} />
              <Route path="report/transfer-chassis" element={<ReportTransferByChassisPage />} />
              <Route path="report/transfer-warehouse" element={<ReportTransferWarehousePage />} />
              <Route path="report/in-transit" element={<ReportInTransitPage />} />
              <Route path="inquiry" element={<StockInquiryPage />} />
              {/* <Route path="warehouse" element={<StockWarehousePage />} /> */}
              {/* <Route path="branch" element={<StockBranchPage />} /> */}
            </Route>

            {/* Stock Management */}
            <Route path="stock" element={<StockLayout />}>
              <Route index element={<Navigate to="/stock/receive" replace />} />
              <Route path="receive" element={<StockReceivePage />} />
              <Route path="receive/history" element={<ReceiveHistoryPage />} />
              <Route path="cost" element={<StockCostPage />} />
              <Route path="cost/summary" element={<CostSummaryPage />} />
              <Route path="repair" element={<StockRepairPage />} />
              <Route path="repair/history" element={<RepairHistoryPage />} />
              <Route path="transfer" element={<StockTransferPage />} />
              <Route path="transfer/history" element={<TransferHistoryPage />} />
              <Route path="transfer/import" element={<TransferImportPage />} />
              <Route path="transfer/report-check" element={<TransferReportCheckPage />} />
              <Route path="transfer/report-account" element={<TransferReportAccountPage />} />
              <Route path="inquiry" element={<StockInquiryPage />} />
            </Route>

            {/* Inquiry */}
            <Route path="inquiry" element={<TabNavigation />}>
              <Route index element={<InquiryByConditionsPage />} />
              <Route path="by-receiving-date" element={<InquiryByReceivingDatePage />} />
              <Route path="stock-on-date" element={<StockOnDatePage />} />
              <Route path="vehicle-stock" element={<VehicleStockQueryPage />} />
              <Route path="sellable-stock" element={<InquirySellableStockPage />} />
              <Route path="in-transit" element={<InquiryInTransitPage />} />
            </Route>

            {/* Mockup routes */}
            <Route path="sales" element={<SalesBasicInfoMockupPage />} />
            <Route path="premiums" element={<GiftPartsStockPage />} />
            <Route path="products" element={<ProductsBasicInfoMockupPage />} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
