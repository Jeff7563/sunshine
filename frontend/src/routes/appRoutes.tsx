import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { AuthProvider, ProtectedMenuRoute, AdminRoute, ProtectedModuleRoute } from '@/features/auth';
import Login from '@/features/auth/components/Login';
import { Dashboard } from '@/features/dashboard';
import ParametersPage from '@/features/parameters/pages/ParametersPage';
import { ParametersDynamicRouteFallback } from '@/features/parameters';
import ProductSetup from '@/features/parameters/setup-product/product-type/pages/ProductSetup';
import InsuranceSetup from '@/features/parameters/setup-company/insurance-companies/pages/InsuranceSetup';
import FinanceSetup from '@/features/parameters/setup-company/finance-companies/pages/FinanceSetup';
import CreditorProfileSetup from '@/features/parameters/setup-company/creditor-profiles/pages/CreditorProfileSetup';
import NamePrefixSetup from '@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup';
import CustomerGroupSetup from '@/features/parameters/setup-company/customer-groups/pages/CustomerGroupSetup';
import CustomerGradeSetup from '@/features/parameters/setup-company/customer-grades/pages/CustomerGradeSetup';
import { CompanySetupPage } from '@/features/parameters/setup-company';
import BranchSetup from '@/features/parameters/setup-organization/branch/pages/BranchSetup';
import WarehouseSetup from '@/features/parameters/setup-organization/warehouse/pages/WarehouseSetup';
import DepartmentPage from '@/features/parameters/setup-organization/departments/pages/department';
import EmployeePage from '@/features/parameters/setup-organization/employees/pages/EmployeePage';

import {
  StockLayout,
  StockReceivePage,
  StockCostPage,
  StockRepairPage,
  TransferWarehousePage,
  TransferReceivingPage,
  TransferHistoryPage,
  TransferImportPage,
  TransferReportCheckPage,
  TransferReportAccountPage,
  TransferApprovalPage,
  RecallHQPage,
  StockReportHubPage,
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
  StockInquiryPage,
  StockExtrasDashboard,
  ReportCancelLogPage,
  StockDesignSystemPage,
  StockDesignStandardV4,
} from '@/features/stock';
import { InquiryByConditionsPage, InquiryByReceivingDatePage, StockOnDatePage, VehicleStockQueryPage, InquirySellableStockPage, InquiryInTransitPage } from '@/features/inquiry';
import TabNavigation from '@/features/inquiry/layout/TabNavigation';
import VendorCompanySetup from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';
import { CustomerProfilePage } from '@/features/parameters/setup-sell/customer-profile';
import { NationalityPage } from '@/features/parameters/setup-sell/setup-nationality';
import { CareersPage } from '@/features/parameters/setup-scoring/setup-career';
import { ResidentialTypesPage } from '@/features/parameters/setup-scoring/setup-residential';
import InquiryDashboard from '@/pages/InquiryDashboard';
import { IdentificationCardsPage } from '@/features/parameters/setup-sell/setup-identification-cards';
import { IncomeRangesPage } from '@/features/parameters/setup-scoring/setup-income';
import { AgeRangesPage } from '@/features/parameters/setup-scoring/setup-age-ranges';
import MaritalStatusPage from '@/features/parameters/setup-scoring/setup-marital-statuses/pages/maritalStatusesPage';
import { CollateralsPage } from '@/features/parameters/setup-scoring/setup-collateral';
import { ActivitiesPage } from '@/features/parameters/setup-scoring/setup-activity';
import { CampaignsPage } from '@/features/parameters/setup-sell/setup-campaigns';
import { ContractStatuses } from '@/features/parameters/setup-sell/setup-contract-statuses';
import { CollectionZones } from '@/features/parameters/setup-sell/setup-collection-zones';
import { OtherWorkPage } from '@/features/parameters/setup-sell/setup-other-work';
import { ExpenseEntryPage } from '@/features/parameters/setup-sell/setup-expense-entries';
import { DocumentAttachmentPage } from '@/features/parameters/setup-sell/setup-document-attachments';
import { default as PaymentTypeSetup } from '@/features/parameters/setup-finance/finance-types';
import { PaymentItemSetup } from '@/features/parameters/setup-finance/finance-payment';
import { SystemStatusPage } from '@/features/system-monitor';
import { BankPage } from '@/features/parameters/setup-finance/finance-bank';
import PassBookPage from '@/features/parameters/setup-finance/finance-passbook/pages/PassBookPage';
import { ReturnedCheckReasonPage } from '@/features/parameters/setup-finance/finance-returned-check-reason';
import { CashierRegisterPage } from '@/features/parameters/setup-finance/finance-cashier';
import { SalesLayout, SalesBookingPage, SalesOrderPage, SalesHistoryPage } from '@/features/sales';
import { SalesFinancePage } from '@/features/sales/sales-finance';
import { SalesEditInstallmentPage, SalesInstallmentContractPage, SalesInstallmentCreditApprovalPage, SalesInstallmentCreditRequestPage } from '@/features/sales/sales-installment';
import { SalesAgentPage } from '@/features/sales/sales-agent';
import CustomerPage from '@/features/sales/customer/pages/Customerpage';
import Mrr from '@/features/sales/components/mrr';
import { SalesReport } from '@/features/sales/sales-report/pages/SalesReportPage';

import BookingReservationReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservationReport';
import BookingNoChassisReport from '@/features/sales/sales-report/pages/ReportBooking/BookingNoChassisReport';
import BookingReservedReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservedReport';
import BookingUnsoldReport from '@/features/sales/sales-report/pages/ReportBooking/BookingUnsoldReport';

import CheckAgentReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckAgenReport';
import CheckFinanceReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckFinanceReport';
import CheckGuarantorReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckGuarantorReport';
import CheckInstallmentReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckInstallmentReport';
import CheckOrderReportRow from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckOrderReport';
import AuditAgentReport from '@/features/sales/sales-report/pages/ReportSaleAudit/AuditAgenReport';
import AuditFinanceReport from '@/features/sales/sales-report/pages/ReportSaleAudit/AuditFunanceReport';
import AuditInstallmentReport from '@/features/sales/sales-report/pages/ReportSaleAudit/AuditInstallmentReport';
import AuditOrderReport from '@/features/sales/sales-report/pages/ReportSaleAudit/AuditOrderReport';
import SumBankReport from '@/features/sales/sales-report/pages/ReportSummarize/SumBankReport';
import SumIncomeReport from '@/features/sales/sales-report/pages/ReportSummarize/SumIncomeReport';
import CustomerHistoryReport from '@/features/sales/sales-report/pages/ReportCustomer/CustomerHistoryReport';
import CustomerPassReport from '@/features/sales/sales-report/pages/ReportCustomer/CustomerPassReport';
import OtherApproveReport from '@/features/sales/sales-report/pages/ReportOther/OtherApproveReport';
import OtherEquipmentReport from '@/features/sales/sales-report/pages/ReportOther/OtherEquipmentReport';
import OtherLogoutReport from '@/features/sales/sales-report/pages/ReportOther/OtherLogoutReport';
import OtherStatusReport from '@/features/sales/sales-report/pages/ReportOther/OtherStatusReport';

import { FinanceLayout, FinancePaymentPage } from '@/features/finance';
import { ProvincesPage } from '@/features/parameters/setup-system/setup-provinces';
import DistrictPage from '@/features/parameters/setup-system/setup-district';
import SubDistrictPage from '@/features/parameters/setup-system/setup-sub-district';
import SalesCalculatePage from '@/features/sales/components/salepricecalculator';
import CheckOrderReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckOrderReport';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import GiftSpareStockPage from '@/features/premiums/gift-spare/stock/GiftSpareStockPage';
import PremiumsLayout from '@/features/premiums/transfer/PremiumsLayout';
import PremiumsReceivePage from '@/features/premiums/product/receive/pages/PremiumsReceivePage';
import WarehouseTransferPage from '@/features/premiums/transfer/warehouse/WarehouseTransferPage';
import InTransitItemsPage from '@/features/premiums/transfer/in-transit/InTransitItemsPage';
import PremiumsReturnPage from '@/features/premiums/product/return/PremiumsReturnPage';
import PremiumsAdjustmentPage from '@/features/premiums/product/adjustment/pages/PremiumsAdjustmentPage';
import PremiumsWithdrawalPage from '@/features/premiums/gift-spare/withdrawal/PremiumsWithdrawalPage';
import PremiumsBacklogPage from '@/features/premiums/product/backlog/PremiumsBacklogPage';
import PremiumsPriceUpdatePage from '@/features/premiums/product/price-update/PremiumsPriceUpdatePage';
import InventoryDepreciationPage from '@/features/premiums/product/depreciation/pages/InventoryDepreciationPage';
import PremiumsReturnVendorPage from '@/features/premiums/product/return-vendor/PremiumsReturnVendorPage';
import PremiumsReceivedCostPage from '@/features/premiums/product/received-cost/pages/PremiumsReceivedCostPage';
import PremiumsRepairCostPage from '@/features/premiums/product/repair-cost/pages/PremiumsRepairCostPage';
import PremiumsRetroactiveTaxPage from '@/features/premiums/product/retroactive-tax/PremiumsRetroactiveTaxPage';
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
import WarehouseStatusPage from '@/features/premiums/gift-spare/warehouse-status/pages/WarehouseStatusPage';
import RBACWorkspace from '@/features/rbac/page';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Main App Routes with Layout */}
        <Route element={<MainLayout />}>
          <Route
            path="dashboard"
            element={
              // <ProtectedModuleRoute>
              <Dashboard />
              // </ProtectedModuleRoute>
            }
          />

          <Route
            path="motorcycles/*"
            element={
              <Navigate to="/stock/receive" replace />
            }
          />

          <Route
            path="premiums/*"
            element={
              <ProtectedMenuRoute requiredPath="/premiums">
                <PremiumsLayout />
              </ProtectedMenuRoute>
            }
          >
            <Route path="warehouse-status" element={<WarehouseStatusPage />} />
            <Route path="*" element={<Navigate to="/premiums" replace />} />
          </Route>

          {/* Redirect /setup-product (legacy database route) to parameters workspace */}
          <Route
            path="setup-product"
            element={<Navigate to="/parameters/setup-company/setup-company-profile" replace />}
          />

          {/* Unified Parameters setup workspace with full nested routing */}
          <Route
            path="parameters"
            element={
              <ProtectedMenuRoute requiredPath="/setup-product">
                <ParametersPage />
              </ProtectedMenuRoute>
            }
          >
            <Route index element={<Navigate to="setup-company/setup-company-profile" replace />} />

            {/* Setup Company */}
            <Route path="setup-company/setup-company-profile" element={<CompanySetupPage />} />
            <Route path="setup-company/insurance-companies" element={<InsuranceSetup />} />
            <Route path="setup-company/finance-companies" element={<FinanceSetup />} />
            <Route path="setup-company/creditor-profiles" element={<CreditorProfileSetup />} />
            <Route path="setup-company/name-prefixes" element={<NamePrefixSetup />} />
            <Route path="setup-company/vendor-companies" element={<VendorCompanySetup />} />
            <Route path="setup-company/customer-groups" element={<CustomerGroupSetup />} />
            <Route path="setup-company/customer-grades" element={<CustomerGradeSetup />} />

            {/* Setup Product */}
            <Route path="setup-product/product-type" element={<ProductSetup />} />

            {/* Setup Finance */}
            <Route path="setup-finance/payment-type" element={<PaymentTypeSetup />} />
            <Route path="setup-finance/payment-items" element={<PaymentItemSetup />} />
            <Route path="setup-finance/bank" element={<BankPage />} />
            <Route path="setup-finance/passbook" element={<PassBookPage />} />
            <Route path="setup-finance/returned-check-reasons" element={<ReturnedCheckReasonPage />} />
            <Route path="setup-finance/cashier" element={<CashierRegisterPage />} />

            {/* Setup Organization */}
            <Route path="setup-organization/branch" element={<BranchSetup />} />
            <Route path="setup-organization/warehouse" element={<WarehouseSetup />} />
            <Route path="setup-organization/departments" element={<DepartmentPage />} />
            <Route path="setup-organization/employees" element={<EmployeePage />} />

            {/* Setup System */}
            <Route path="setup-system/provinces" element={<ProvincesPage />} />
            <Route path="setup-system/districts" element={<DistrictPage />} />
            <Route path="setup-system/sub-districts" element={<SubDistrictPage />} />

            {/* Setup Scoring */}
            <Route path="setup-scoring/careers" element={<CareersPage />} />
            <Route path="setup-scoring/income-ranges" element={<IncomeRangesPage />} />
            <Route path="setup-scoring/age-ranges" element={<AgeRangesPage />} />
            <Route path="setup-scoring/marital-statuses" element={<MaritalStatusPage />} />
            <Route path="setup-scoring/collaterals" element={<CollateralsPage />} />
            <Route path="setup-scoring/activities" element={<ActivitiesPage />} />
            <Route path="setup-scoring/residential-types" element={<ResidentialTypesPage />} />

            {/* Setup Sell */}
            <Route path="setup-sell/customer-profile" element={<CustomerProfilePage />} />
            <Route path="setup-sell/nationality" element={<NationalityPage />} />
            <Route path="setup-sell/careers" element={<CareersPage />} />
            <Route path="setup-sell/residential-types" element={<ResidentialTypesPage />} />
            <Route path="setup-sell/identification-cards" element={<IdentificationCardsPage />} />
            <Route path="setup-sell/income-ranges" element={<IncomeRangesPage />} />
            <Route path="setup-sell/age-ranges" element={<AgeRangesPage />} />
            <Route path="setup-sell/marital-statuses" element={<MaritalStatusPage />} />
            <Route path="setup-sell/collaterals" element={<CollateralsPage />} />
            <Route path="setup-sell/activities" element={<ActivitiesPage />} />
            <Route path="setup-sell/campaigns" element={<CampaignsPage />} />
            <Route path="setup-sell/contract-statuses" element={<ContractStatuses />} />
            <Route path="setup-sell/collection-zones" element={<CollectionZones />} />
            <Route path="setup-sell/setup-other-work" element={<OtherWorkPage />} />
            <Route path="setup-sell/setup-expense-entries" element={<ExpenseEntryPage />} />
            <Route path="setup-sell/setup-document-attachments" element={<DocumentAttachmentPage />} />

            {/* Fallback route within parameters */}
            <Route path="*" element={<ParametersDynamicRouteFallback />} />
          </Route>

          <Route
            path="sales/*"
            element={
              <ProtectedMenuRoute requiredPath="/sales">
                <SalesLayout />
              </ProtectedMenuRoute>
            }
          >
            <Route index element={<ProductSalesPage />} />
            <Route path="promotions" element={<SalesPromotionPage />} />
            <Route path="*" element={<Navigate to="/sales/booking" replace />} />
          </Route>

          <Route
            path="products/*"
            element={
              <Navigate to="/parameters/setup-product/product-type" replace />
            }
          />

          <Route
            path="stock"
            element={
              <ProtectedMenuRoute requiredPath="/stock">
                <StockLayout />
              </ProtectedMenuRoute>
            }
          >
            <Route index element={<Navigate to="receive" replace />} />
            <Route path="receive" element={<StockReceivePage />} />
            <Route path="cost" element={<StockCostPage />} />
            <Route path="repair" element={<StockRepairPage />} />
            <Route path="transfer" element={<TransferWarehousePage />} />
            <Route path="transfer/warehouse" element={<TransferWarehousePage />} />
            <Route path="transfer/receiving" element={<TransferReceivingPage />} />
            <Route path="transfer/history" element={<TransferHistoryPage />} />
            <Route path="transfer/import" element={<TransferImportPage />} />
            <Route path="transfer/report-check" element={<TransferReportCheckPage />} />
            <Route path="transfer/report-account" element={<TransferReportAccountPage />} />
            <Route path="transfer/approval" element={<TransferApprovalPage />} />
            <Route path="recall" element={<RecallHQPage />} />
            <Route path="report" element={<StockReportHubPage />} />
            <Route path="report/receive-transfer" element={<ReportReceiveTransferPage />} />
            <Route path="report/transfer-by-chassis" element={<ReportTransferByChassisPage />} />
            <Route path="report/transfer-warehouse" element={<ReportTransferWarehousePage />} />
            <Route path="report/in-transit" element={<ReportInTransitPage />} />
            <Route path="report/receive-cost" element={<ReportReceiveCostPage />} />
            <Route path="report/inventory" element={<ReportInventoryPage />} />
            <Route path="report/receive-summary" element={<ReportReceiveSummaryPage />} />
            <Route path="report/receive-excel" element={<ReportReceiveExcelPage />} />
            <Route path="report/inventory-excel" element={<ReportInventoryExcelPage />} />
            <Route path="report/transfer-excel" element={<ReportTransferExcelPage />} />
            <Route path="extras" element={<StockExtrasDashboard />} />
            <Route path="extras/cancel-log" element={<ReportCancelLogPage />} />
            <Route path="extras/design-system" element={<StockDesignSystemPage />} />
            <Route path="extras/design-standard" element={<StockDesignStandardV4 />} />
            <Route path="desig-standard-v4" element={<StockDesignStandardV4 />} />
            <Route path="design-standard-v4" element={<StockDesignStandardV4 />} />
            <Route path="inquiry" element={<StockInquiryPage />} />
            <Route path="*" element={<Navigate to="/stock/receive" replace />} />
          </Route>

          <Route
            path="permissions/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Menu Management */}
          <Route
            path="menu-management/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Administration */}
          <Route
            path="administration/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Account Management */}
          <Route
            path="accounts/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Unified RBAC Workspace routes */}
          <Route
            path="rbac/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />
          <Route
            path="rbac/*"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />
          <Route
            path="set-template"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Developer / Admin Only */}
          <Route
            path="system-status"
            element={
              <AdminRoute>
                <SystemStatusPage />
              </AdminRoute>
            }
          />
        </Route>

        {/* Sales Management */}
        <Route
          path="sales"
          element={
            <ProtectedModuleRoute>
              <SalesLayout />
            </ProtectedModuleRoute>
          }
        >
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
          <Route path="mrr" element={<Mrr />} />
          <Route path="calculate" element={<SalesCalculatePage />} />
          <Route path="history" element={<SalesHistoryPage />} />
          <Route path="report" element={<SalesReport />} />

          {/* Sales Report */}
          <Route path="sales-report/booking/received" element={<BookingReservationReport />} />
          <Route path="sales-report/booking/no-chassis" element={<BookingNoChassisReport />} />
          <Route path="sales-report/booking/reserved" element={<BookingReservedReport />} />
          <Route path="sales-report/booking/unsold" element={<BookingUnsoldReport />} />

          <Route path="sales-report/sale-check" element={<CheckOrderReport />} />
          <Route path="sales-report/sale-check/order" element={<CheckOrderReportRow />} />
          <Route path="sales-report/sale-check/agent" element={<CheckAgentReport />} />
          <Route path="sales-report/sale-check/finance" element={<CheckFinanceReport />} />
          <Route path="sales-report/sale-check/guarantor" element={<CheckGuarantorReport />} />
          <Route path="sales-report/sale-check/installment" element={<CheckInstallmentReport />} />

          <Route path="sales-report/sale-account/agent" element={<AuditAgentReport />} />
          <Route path="sales-report/sale-account/finance" element={<AuditFinanceReport />} />
          <Route path="sales-report/sale-account/installment" element={<AuditInstallmentReport />} />
          <Route path="sales-report/sale-account/cash-credit" element={<AuditOrderReport />} />

          <Route path="sales-report/contract-summary/bank" element={<SumBankReport />} />
          <Route path="sales-report/contract-summary/monthly-income" element={<SumIncomeReport />} />

          <Route path="sales-report/customer-history" element={<CustomerHistoryReport />} />
          <Route path="sales-report/customer-change-id" element={<CustomerPassReport />} />

          <Route path="sales-report/sale-other/approve" element={<OtherApproveReport />} />
          <Route path="sales-report/sale-other/equipment-gift" element={<OtherEquipmentReport />} />
          <Route path="sales-report/sale-other/moved-out" element={<OtherLogoutReport />} />
          <Route path="sales-report/sale-other/status-report" element={<OtherStatusReport />} />


        </Route>

        {/* Finance Management */}
        <Route
          path="finance"
          element={
            <ProtectedModuleRoute>
              <FinanceLayout />
            </ProtectedModuleRoute>
          }
        >
          <Route index element={<Navigate to="/finance/payment" replace />} />
          <Route path="payment" element={<FinancePaymentPage />} />
        </Route>

        {/* Inquiry */}
        <Route
          path="inquiry-dashboard"
          element={
            <ProtectedModuleRoute>
              <InquiryDashboard />
            </ProtectedModuleRoute>
          }
        />
        <Route
          path="inquiry"
          element={
            <ProtectedModuleRoute>
              <TabNavigation />
            </ProtectedModuleRoute>
          }
        >
          <Route index element={<InquiryByConditionsPage />} />
          <Route path="by-receiving-date" element={<InquiryByReceivingDatePage />} />
          <Route path="stock-on-date" element={<StockOnDatePage />} />
          <Route path="vehicle-stock" element={<VehicleStockQueryPage />} />
          <Route path="sellable-stock" element={<InquirySellableStockPage />} />
          <Route path="in-transit" element={<InquiryInTransitPage />} />
        </Route>

        {/* Premiums Section */}
        <Route
          path="premiums"
          element={
            <ProtectedModuleRoute>
              <PremiumsLayout />
            </ProtectedModuleRoute>
          }
        >
          <Route index element={<GiftSpareStockPage />} />
          <Route path="receive" element={<PremiumsReceivePage />} />
          <Route path="sales" element={<ProductSalesPage />} />
          <Route path="warehouse-status" element={<></>} />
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

        {/* RBAC Workspace Routes */}
        <Route path="permissions" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="set-template" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="menu-management" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac/menus" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="accounts" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="route-policies" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="system-operations" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac/api-tools" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;
