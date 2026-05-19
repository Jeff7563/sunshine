// Main Application Entry Point
// Main App Componenttt

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth';
import { MainLayout } from './layouts';
import Login from './features/auth/components/Login';
import { Dashboard } from './features/dashboard';
import { MotorcycleList } from './features/motorcycles';
import { ProductsBasicInfoMockupPage } from './features/mockups';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import GiftSpareStockPage from '@/features/premiums/gift-spare/pages/GiftSpareStock';
import PremiumsLayout from '@/features/premiums/PremiumsLayout';
import PremiumsReceivePage from '@/features/premiums/gift-spare/pages/PremiumsReceivePage';
import WarehouseTransferPage from '@/features/premiums/transfer/warehouse/WarehouseTransferPage';
import InTransitItemsPage from '@/features/premiums/transfer/in-transit/InTransitItemsPage';
import PremiumsReturnPage from '@/features/premiums/gift-spare/pages/PremiumsReturnPage';
import WarehouseStatusPage from '@/features/premiums/gift-spare/pages/WarehouseStatusPage';
import PremiumsAdjustmentPage from '@/features/premiums/gift-spare/pages/PremiumsAdjustmentPage';
import PremiumsWithdrawalPage from '@/features/premiums/gift-spare/pages/PremiumsWithdrawalPage';
import PremiumsBacklogPage from '@/features/premiums/gift-spare/pages/PremiumsBacklogPage';
import PremiumsPriceUpdatePage from '@/features/premiums/gift-spare/pages/PremiumsPriceUpdatePage';
import InventoryDepreciationPage from '@/features/premiums/gift-spare/pages/InventoryDepreciationPage';
import PremiumsReturnVendorPage from '@/features/premiums/gift-spare/pages/PremiumsReturnVendorPage';
import PremiumsReceivedCostPage from '@/features/premiums/gift-spare/pages/PremiumsReceivedCostPage';
import PremiumsRepairCostPage from '@/features/premiums/gift-spare/pages/PremiumsRepairCostPage';
import PremiumsRetroactiveTaxPage from '@/features/premiums/gift-spare/pages/PremiumsRetroactiveTaxPage';
import { BrandSetupPage, ProductGroupSetupPage, ProductMasterPage, ProductBranchSetupPage } from '@/features/premiums/setup';
import {
  ReceiveReportPage,
  StockBalanceReportPage,
  MovementReportPage,
  TransferReportPage,
  GiveawaySalesReportPage,
  ReturnExchangeReportPage,
  AdjustmentReportPage,
  NonMovingReportPage,
  GiveawayTradeReportPage,
  PromotionPerformanceReportPage
} from '@/features/premiums/reports/PremiumReports';
import PremiumReportsOverview from '@/features/premiums/reports/PremiumReportsOverview';
import { PermissionManagement } from './features/permissions';
import ParametersPage from './features/parameters/pages/ParametersPage';
import ProductSetup from './features/parameters/setup-product/product-type/pages/ProductSetup';
import BrandSetup from './features/parameters/setup-product/product-brand/pages/BrandSetup';
import ModelSetup from './features/parameters/setup-product/product-model/pages/ModelSetup';
import SubModelSetup from './features/parameters/setup-product/product-model/pages/SubModelSetup';
import StyleSetup from './features/parameters/setup-product/product-style/pages/StyleSetup';
import ColorSetup from './features/parameters/setup-product/product-color/pages/ColorSetup';
import SizeSetup from './features/parameters/setup-product/product-size/pages/SizeSetup';
import PriceSetup from './features/parameters/setup-product/product-price/pages/PriceSetup';
import ConditionsSetup from './features/parameters/setup-product/product-conditions/pages/ConditionsSetup';
import GradesSetup from './features/parameters/setup-product/product-grades/pages/GradesSetup';
import StatusSetup from './features/parameters/setup-product/product-status/pages/StatusSetup';
import InsuranceSetup from './features/parameters/setup-company/insurance-companies/pages/InsuranceSetup';
import FinanceSetup from './features/parameters/setup-company/finance-companies/pages/FinanceSetup';
import CreditorProfileSetup from './features/parameters/setup-company/creditor-profiles/pages/CreditorProfileSetup';
import NamePrefixSetup from './features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup';
import CustomerGroupSetup from './features/parameters/setup-company/customer-groups/pages/CustomerGroupSetup';
import CustomerGradeSetup from './features/parameters/setup-company/customer-grades/pages/CustomerGradeSetup';
import { CompanySetupPage } from './features/parameters/setup-company';
import BranchSetup from './features/parameters/setup-organization/branch/pages/BranchSetup';
import WarehouseSetup from './features/parameters/setup-organization/warehouse/pages/WarehouseSetup';
import { MenuManagement } from './features/menu';
import { Administration } from './features/administration';
import { AccountManagement } from './features/accounts';
import DepartmentSetup from './features/parameters/setup-organization/departments/pages/department';
import EmployeePage from './features/parameters/setup-organization/employees/pages/EmployeePage';
import CompanyLicensePage from './features/parameters/setup-organization/company-license';
import {
  StockLayout,
  StockReceivePage,
  StockCostPage,
  StockRepairPage,
  RepairHistoryPage,
  StockTransferPage,
  TransferWarehousePage,
  TransferReceivingPage,
  TransferHistoryPage,
  TransferImportPage,
  TransferReportCheckPage,
  TransferReportAccountPage,
  StockInquiryPage,
  TransferApprovalPage,
  VehicleEditDetailPage,
  VehicleEditChassisPage,
  RecallHQPage,
  RetroactiveTaxInvoicePage,
  ReportReceiveCostPage,
  ReportInventoryPage,
  ReportReceiveSummaryPage,
  ReportCancelLogPage,
  ReportInTransitPage,
  ReportReceiveTransferPage,
  ReportTransferByChassisPage,
  ReportTransferWarehousePage,
  StockReportHubPage,
  StockExtrasDashboard,
  ReportReceiveExcelPage,
  ReportInventoryExcelPage,
  ReportTransferExcelPage,
  StockDesignSystemPage,
  StockDesignStandardV4,
} from './features/stock';
import { InquiryByConditionsPage, InquiryByReceivingDatePage, StockOnDatePage, VehicleStockQueryPage, InquirySellableStockPage, InquiryInTransitPage } from './features/inquiry';
import TabNavigation from './features/inquiry/layout/TabNavigation';
import NumberSetup from './features/parameters/setup-number/pages/numberSetup';
import VendorCompanySetup from './features/parameters/setup-company/vendor-companies/pages/VendorPage';
import { CustomerProfilePage } from './features/parameters/setup-sell/customer-profile';
import { NationalityPage } from './features/parameters/setup-sell/setup-nationality';
import { CareersPage } from './features/parameters/setup-scoring/setup-career';
import { ResidentialTypesPage } from './features/parameters/setup-scoring/setup-residential';
import InquiryDashboard from './pages/InquiryDashboard';
import { IdentificationCardsPage } from './features/parameters/setup-sell/setup-identification-cards';
import { IncomeRangesPage } from './features/parameters/setup-scoring/setup-income';
import { AgeRangesPage } from './features/parameters/setup-scoring/setup-age-ranges';
import MaritalStatusesPage from './features/parameters/setup-scoring/setup-marital-statuses/pages/maritalStatusesPage';
import { CollateralsPage } from './features/parameters/setup-scoring/setup-collateral';
import { ActivitiesPage } from './features/parameters/setup-scoring/setup-activity';
import { CampaignsPage } from './features/parameters/setup-sell/setup-campaigns';
import { ContractStatuses } from './features/parameters/setup-sell/setup-contract-statuses';
import { CollectionZones } from './features/parameters/setup-sell/setup-collection-zones';
import { OtherWorkPage } from './features/parameters/setup-sell/setup-other-work';
import { ExpenseEntryPage } from './features/parameters/setup-sell/setup-expense-entries';
import { DocumentAttachmentPage } from './features/parameters/setup-sell/setup-document-attachments';
import { RejectionReasonPage } from './features/parameters/setup-rejection-reasons';
import { DepositTypesPage } from './features/parameters/setup-sell/setup-deposit-types';
import { default as PaymentTypeSetup } from './features/parameters/setup-finance/finance-types';
import { PaymentItemSetup } from './features/parameters/setup-finance/finance-payment';
import { AdminRoute } from './features/auth';
import { SystemStatusPage, ModuleHealthPage } from './features/system-monitor';
import { AlertProvider } from './features/system-monitor/components/AlertProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { BankPage } from './features/parameters/setup-finance/finance-bank';
import PassBookPage from './features/parameters/setup-finance/finance-passbook/pages/PassBookPage';
import { ReturnedCheckReasonPage } from './features/parameters/setup-finance/finance-returned-check-reason';
import { CashierRegisterPage } from './features/parameters/setup-finance/finance-cashier';
// import ProtectedRoute from './features/auth/components/ProtectedRoute';
import { SalesLayout, SalesBookingPage, SalesOrderPage, SalesHistoryPage } from './features/sales';
import CustomerPage from './features/sales/customer/pages/Customerpage';
import Mrr from './features/sales/components/mrr';
import SalesCalculatePage from './features/sales/components/salepricecalculator';
import { SalesReport } from './features/sales/sales-report/pages/SalesReportPage';

//import Report Sales
import BookingReservationReport from './features/sales/sales-report/pages/ReportBooking/BookingReservationReport';
import BookingNoChassisReport from './features/sales/sales-report/pages/ReportBooking/BookingNoChassisReport';
import BookingReservedReport from './features/sales/sales-report/pages/ReportBooking/BookingReservedReport';
import BookingUnsoldReport from './features/sales/sales-report/pages/ReportBooking/BookingUnsoldReport';
import ChackOrderRepoer from './features/sales/sales-report/pages/ReportSaleCheck/CheckOrderReport';
import CheckInstallmentReport from './features/sales/sales-report/pages/ReportSaleCheck/CheckInstallmentReport';
import CheckFinanceReport from './features/sales/sales-report/pages/ReportSaleCheck/CheckFinanceReport';
import ChackAgentReport from './features/sales/sales-report/pages/ReportSaleCheck/CheckAgenReport';
import CheckGuarantorReport from './features/sales/sales-report/pages/ReportSaleCheck/CheckGuarantorReport';
import AuditOrderReport from './features/sales/sales-report/pages/ReportSaleAudit/AuditOrderReport';
import AuditInstallmentReport from './features/sales/sales-report/pages/ReportSaleAudit/AuditInstallmentReport';
import AuditFinanceReport from './features/sales/sales-report/pages/ReportSaleAudit/AuditFunanceReport';
import AuditAgentReport from './features/sales/sales-report/pages/ReportSaleAudit/AuditAgenReport';
import CustomerHistoryReport from './features/sales/sales-report/pages/ReportCustomer/CustomerHistoryReport';
import CustomerPassReport from './features/sales/sales-report/pages/ReportCustomer/CustomerPassReport';
import SumBankReport from './features/sales/sales-report/pages/ReportSummarize/SumBankReport';
import SumIncomeReport from './features/sales/sales-report/pages/ReportSummarize/SumIncomeReport';
import OtherStatusReport from './features/sales/sales-report/pages/ReportOther/OtherStatusReport';
import OtherEquipmentReport from './features/sales/sales-report/pages/ReportOther/OtherEquipmentReport';
import OtherApproveReport from './features/sales/sales-report/pages/ReportOther/OtherApproveReport';
import OtherLogoutReport from './features/sales/sales-report/pages/ReportOther/OtherLogoutReport';

import { SalesFinancePage } from './features/sales/sales-finance';
import { SalesAgentPage } from './features/sales/sales-agent';
import {
  SalesInstallmentCreditRequestPage,
  SalesInstallmentCreditApprovalPage,
  SalesInstallmentContractPage,
  SalesEditInstallmentPage,
  
} from './features/sales/sales-installment';

import { FinanceLayout, FinancePaymentPage } from './features/finance';


function App() {
  return (
    <AlertProvider>
      <ErrorBoundary>
        <AuthProvider>
          <Router>
          <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={<Login />}
          />

          {/* Protected Routes - ทุกหน้าที่อยู่ในนี้ต้อง Login ก่อน */}
        <Route
            path="/"
            element={
              // <ProtectedRoute>
              <MainLayout />
              // </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="motorcycles" element={<MotorcycleList />} />
            <Route path="parameters" element={<ParametersPage />}>
              <Route path="setup-product/product-type" element={<ProductSetup />} />
              <Route path="setup-product/brand" element={<BrandSetup />} />
              <Route path="setup-product/model" element={<ModelSetup />} />
              <Route path="setup-product/sub-model" element={<SubModelSetup />} />
              <Route path="setup-product/style" element={<StyleSetup />} />
              <Route path="setup-product/color" element={<ColorSetup />} />
              <Route path="setup-product/size" element={<SizeSetup />} />
              <Route path="setup-product/price" element={<PriceSetup />} />
              <Route path="setup-product/conditions" element={<ConditionsSetup />} />
              <Route path="setup-product/grades" element={<GradesSetup />} />
              <Route path="setup-product/status" element={<StatusSetup />} />
              <Route path="setup-company/insurance-companies" element={<InsuranceSetup />} />
              <Route path="setup-company/finance-companies" element={<FinanceSetup />} />
              <Route path="setup-company/creditor-profiles" element={<CreditorProfileSetup />} />
              <Route path="setup-company/name-prefixes" element={<NamePrefixSetup />} />
              <Route path="setup-company/customer-groups" element={<CustomerGroupSetup />} />
              <Route path="setup-company/customer-grades" element={<CustomerGradeSetup />} />
              <Route path="setup-company/setup-company-profile" element={<CompanySetupPage />} />
              <Route path="setup-organization/branch" element={<BranchSetup />} />
              <Route path="setup-organization/warehouse" element={<WarehouseSetup />} />
              <Route path="setup-organization/departments" element={<DepartmentSetup />} />
              <Route path="setup-organization/employees" element={<EmployeePage />} />
              <Route path="setup-number" element={<NumberSetup />} />
              <Route path="setup-sell/customer-profile" element={<CustomerProfilePage />} />
              <Route path="setup-sell/nationality" element={<NationalityPage />} />
              <Route path="setup-scoring/careers" element={<CareersPage />} />
              <Route path="setup-scoring/residential-types" element={<ResidentialTypesPage />} />
              <Route index element={<Navigate to="/parameters/setup-product/product-type" replace />} />
              <Route path="setup-company/vendor-companies" element={<VendorCompanySetup />} />
              <Route path="setup-sell/identification-cards" element={<IdentificationCardsPage />} />
              <Route path="setup-scoring/income-ranges" element={<IncomeRangesPage />} />
              <Route path="setup-scoring/age-ranges" element={<AgeRangesPage />} />
              <Route path="setup-scoring/marital-statuses" element={<MaritalStatusesPage />} />
              <Route path="setup-scoring/collaterals" element={<CollateralsPage />} />
              <Route path="setup-scoring/activities" element={<ActivitiesPage />} />
              <Route path="setup-sell/campaigns" element={<CampaignsPage />} />
              <Route path="setup-sell/contract-statuses" element={<ContractStatuses />} />
              <Route path="setup-sell/collection-zones" element={<CollectionZones />} />
              <Route path="setup-sell/setup-other-work" element={<OtherWorkPage />} />
              <Route path="setup-sell/setup-expense-entries" element={<ExpenseEntryPage />} />
              <Route path="setup-sell/setup-document-attachments" element={<DocumentAttachmentPage />} />
              <Route path="setup-sell/deposit-types" element={<DepositTypesPage />} />
              <Route path="setup-rejection-reasons" element={<RejectionReasonPage />} />
              <Route path="setup-finance/payment-type" element={<PaymentTypeSetup />} />
              <Route path="setup-finance/payment-items" element={<PaymentItemSetup />} />
              <Route path="setup-finance/bank" element={<BankPage />} />
              <Route path="setup-finance/passbook" element={<PassBookPage />} />
              <Route path="setup-finance/returned-check-reasons" element={<ReturnedCheckReasonPage />} />
              <Route path="setup-finance/cashier" element={<Navigate to="/parameters/setup-finance/cashier/register" replace />} />
              <Route path="setup-finance/cashier/register" element={<CashierRegisterPage />} />
              <Route path="setup-organization/company-license" element={<CompanyLicensePage />} />
            </Route>
            <Route path="permissions" element={<PermissionManagement />} />
            <Route path="menu-management" element={<MenuManagement />} />
            <Route path="administration" element={<Administration />} />
            <Route path="accounts" element={<AccountManagement />} />
            <Route path="setup-product" element={<ParametersPage />} />
            
            {/* Developer / Admin Only */}
            <Route
              path="system-status"
              element={
                <AdminRoute>
                  <SystemStatusPage />
                </AdminRoute>
              }
            />
            
            <Route
              path="system-status/modules"
              element={
                <AdminRoute>
                  <ModuleHealthPage />
                </AdminRoute>
              }
            />

            {/* Stock Management */}
            <Route path="stock" element={<StockLayout />}>
              <Route index element={<Navigate to="/stock/receive" replace />} />
              <Route path="receive" element={<StockReceivePage />} />

              <Route path="receive/tax-invoice" element={<RetroactiveTaxInvoicePage />} />
              <Route path="cost" element={<StockCostPage />} />
              <Route path="repair" element={<StockRepairPage />} />
              <Route path="repair/history" element={<RepairHistoryPage />} />
              <Route path="transfer" element={<StockTransferPage />} />
              <Route path="transfer/warehouse" element={<TransferWarehousePage />} />
              <Route path="transfer/receiving" element={<TransferReceivingPage />} />
              <Route path="transfer/history" element={<TransferHistoryPage />} />
              <Route path="transfer/import" element={<TransferImportPage />} />
              <Route path="transfer/approval" element={<TransferApprovalPage />} />
              <Route path="vehicle-edit/detail" element={<VehicleEditDetailPage />} />
              <Route path="vehicle-edit/chassis" element={<VehicleEditChassisPage />} />
              <Route path="recall" element={<RecallHQPage />} />
              <Route path="report" element={<StockReportHubPage />} />
              <Route path="recall" element={<RecallHQPage />} />
              <Route path="report/transfer-check" element={<TransferReportCheckPage />} />
              <Route path="report/transfer-account" element={<TransferReportAccountPage />} />
              <Route path="report/receive-transfer" element={<ReportReceiveTransferPage />} />
              <Route path="report/transfer-chassis" element={<ReportTransferByChassisPage />} />
              <Route path="report/transfer-warehouse" element={<ReportTransferWarehousePage />} />
              <Route path="report/in-transit" element={<ReportInTransitPage />} />
              <Route path="report/receive-cost" element={<ReportReceiveCostPage />} />
              <Route path="report/inventory" element={<ReportInventoryPage />} />
              <Route path="report/inventory-excel" element={<ReportInventoryExcelPage />} />
              <Route path="report/receive-summary" element={<ReportReceiveSummaryPage />} />
              <Route path="report/receive-excel" element={<ReportReceiveExcelPage />} />
              <Route path="report/transfer-excel" element={<ReportTransferExcelPage />} />
              <Route path="report/cancel-log" element={<ReportCancelLogPage />} />
              <Route path="extras" element={<StockExtrasDashboard />} />
              <Route path="inquiry" element={<StockInquiryPage />} />
              <Route path="design-system" element={<StockDesignSystemPage />} />
              <Route path="design-standard-v4" element={<StockDesignStandardV4 />} />
            </Route>

            {/* Sales Management */}
            <Route path="sales" element={<SalesLayout />}>
              <Route index element={<Navigate to="/sales/booking" replace />} />
              <Route path="booking" element={<SalesBookingPage />} />
              <Route path="order" element={<SalesOrderPage />} />
              <Route path="finance" element={<SalesFinancePage />} />
              <Route path="installment/credit-request" element={<SalesInstallmentCreditRequestPage />} />
              <Route path="installment/credit-approval" element={<SalesInstallmentCreditApprovalPage />} />
              <Route path="installment/contract" element={<SalesInstallmentContractPage />} />
              <Route path="edit-installment" element={<SalesEditInstallmentPage />} />
              <Route path="agents" element={<SalesAgentPage />} />
              <Route path="customers/new" element={<CustomerPage />} />
              <Route path="mrr" element={<Mrr/>} />
              <Route path="calculate" element={<SalesCalculatePage />} />
              <Route path="history" element={<SalesHistoryPage />} />
              <Route path="report" element={<SalesReport />} />

              {/* Sales Report */}
             <Route path="sales-report/booking/received" element={<BookingReservationReport />} />
             <Route path="sales-report/booking/no-chassis" element={<BookingNoChassisReport />} />
             <Route path="sales-report/booking/reserved" element={<BookingReservedReport />} />
             <Route path="sales-report/booking/unsold" element={<BookingUnsoldReport />} />
             <Route path="sales-report/sale-check" element={<ChackOrderRepoer />} />
             <Route path="sales-report/sale-check/installment" element={<CheckInstallmentReport />} />
             <Route path="sales-report/sale-check/finance" element={<CheckFinanceReport />} />
             <Route path="sales-report/sale-check/agent" element={<ChackAgentReport />} />
             <Route path="sales-report/sale-check/guarantor" element={<CheckGuarantorReport />} />
             <Route path="sales-report/sale-audit" element={<AuditOrderReport />} />
             <Route path="sales-report/sale-audit/installment" element={<AuditInstallmentReport />} />
             <Route path="sales-report/sale-audit/finance" element={<AuditFinanceReport />} />
             <Route path="sales-report/sale-audit/agent" element={<AuditAgentReport />} />
             <Route path="sales-report/customer/history" element={<CustomerHistoryReport />} />
             <Route path="sales-report/customer/change-pass" element={<CustomerPassReport />} />
             <Route path="sales-report/contract/sum-bank" element={<SumBankReport />} />
             <Route path="sales-report/contract/sum-income" element={<SumIncomeReport />} />
             <Route path="sales-report/other/contract-status" element={<OtherStatusReport />} />
             <Route path="sales-report/other/equipment" element={<OtherEquipmentReport />} />
             <Route path="sales-report/other/approve" element={<OtherApproveReport />} />
             <Route path="sales-report/other/logout" element={<OtherLogoutReport />} />


            </Route>

            {/* Finance Management */}
<Route path="finance" element={<FinanceLayout />}>
  <Route index element={<Navigate to="/finance/payment" replace />} />
  <Route path="payment" element={<FinancePaymentPage />} />
</Route>

            {/* Inquiry */}
            <Route path="inquiry-dashboard" element={<InquiryDashboard />} />
            <Route path="inquiry" element={<TabNavigation />}>
              <Route index element={<InquiryByConditionsPage />} />
              <Route path="by-receiving-date" element={<InquiryByReceivingDatePage />} />
              <Route path="stock-on-date" element={<StockOnDatePage />} />
              <Route path="vehicle-stock" element={<VehicleStockQueryPage />} />
              <Route path="sellable-stock" element={<InquirySellableStockPage />} />
              <Route path="in-transit" element={<InquiryInTransitPage />} />
            </Route>

            {/* Mockup routes */}

            {/* Premiums Section */}
            <Route path="premiums" element={<PremiumsLayout />}>
              <Route index element={<GiftSpareStockPage />} />
              {/* <Route path="sales" element={<ProductSalesPage />} /> */}
              <Route path="receive" element={<PremiumsReceivePage />} />
              <Route path="transfer" element={<WarehouseTransferPage />} />
              <Route path="in-transit" element={<InTransitItemsPage />} />
              <Route path="return-exchange" element={<PremiumsReturnPage />} />
              <Route path="return-vendor" element={<PremiumsReturnVendorPage />} />
              <Route path="adjustment" element={<PremiumsAdjustmentPage />} />
              <Route path="withdrawal" element={<PremiumsWithdrawalPage />} />
              <Route path="backlog" element={<PremiumsBacklogPage />} />
              <Route path="depreciation" element={<InventoryDepreciationPage />} />
              <Route path="price-update" element={<PremiumsPriceUpdatePage />} />
              <Route path="received-cost" element={<PremiumsReceivedCostPage />} />
              <Route path="repair-cost" element={<PremiumsRepairCostPage />} />
              <Route path="backdated-tax" element={<PremiumsRetroactiveTaxPage />} />
              <Route path="promotions" element={<SalesPromotionPage />} />
              <Route path="setup/brands" element={<BrandSetupPage />} />
              <Route path="setup/product-groups" element={<ProductGroupSetupPage />} />
              <Route path="setup/product-master" element={<ProductMasterPage />} />
              <Route path="setup/product-branch" element={<ProductBranchSetupPage />} />
              <Route path="reports">
                <Route index element={<PremiumReportsOverview />} />
                <Route path="receive" element={<ReceiveReportPage />} />
                <Route path="stock-balance" element={<StockBalanceReportPage />} />
                <Route path="movement" element={<MovementReportPage />} />
                <Route path="transfer" element={<TransferReportPage />} />
                <Route path="giveaway-trade" element={<GiveawayTradeReportPage />} />
                <Route path="giveaway-sales" element={<GiveawaySalesReportPage />} />
                <Route path="return-exchange" element={<ReturnExchangeReportPage />} />
                <Route path="adjustment" element={<AdjustmentReportPage />} />
                <Route path="non-moving" element={<NonMovingReportPage />} />
                <Route path="promotion-performance" element={<PromotionPerformanceReportPage />} />
              </Route>
            </Route>
            <Route path="products" element={<ProductsBasicInfoMockupPage />} />
          </Route>


          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
        </AuthProvider>
      </ErrorBoundary>
    </AlertProvider>
  );
}

export default App;
