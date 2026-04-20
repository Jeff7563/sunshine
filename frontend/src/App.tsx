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
import { ParametersPage } from './features/setup-product';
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
  StockBranchPage,
  StockWarehousePage,
  ReportReceiveTransferPage, ReportTransferByChassisPage,
  ReportTransferWarehousePage, ReportInTransitPage,
} from './features/stock';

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
