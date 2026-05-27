import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { ProtectedRoute, ProtectedModuleRoute } from '@/features/auth';
import AdminRoute from '@/features/auth/components/AdminRoute';
import Login from '@/features/auth/components/Login';
import { Dashboard } from '@/features/dashboard';
import { MotorcycleList } from '@/features/motorcycles';
import ParametersPage from '@/features/parameters/pages/ParametersPage';
import ProductSetup from '@/features/parameters/setup-product/product-type/pages/ProductSetup';
import BrandSetup from '@/features/parameters/setup-product/product-brand/pages/BrandSetup';
import ModelSetup from '@/features/parameters/setup-product/product-model/pages/ModelSetup';
import SubModelSetup from '@/features/parameters/setup-product/product-model/pages/SubModelSetup';
import StyleSetup from '@/features/parameters/setup-product/product-style/pages/StyleSetup';
import ColorSetup from '@/features/parameters/setup-product/product-color/pages/ColorSetup';
import SizeSetup from '@/features/parameters/setup-product/product-size/pages/SizeSetup';
import PriceSetup from '@/features/parameters/setup-product/product-price/pages/PriceSetup';
import ConditionsSetup from '@/features/parameters/setup-product/product-conditions/pages/ConditionsSetup';
import GradesSetup from '@/features/parameters/setup-product/product-grades/pages/GradesSetup';
import StatusSetup from '@/features/parameters/setup-product/product-status/pages/StatusSetup';
import InsuranceSetup from '@/features/parameters/setup-company/insurance-companies/pages/InsuranceSetup';
import FinanceSetup from '@/features/parameters/setup-company/finance-companies/pages/FinanceSetup';
import CreditorProfileSetup from '@/features/parameters/setup-company/creditor-profiles/pages/CreditorProfileSetup';
import NamePrefixSetup from '@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup';
import CustomerGroupSetup from '@/features/parameters/setup-company/customer-groups/pages/CustomerGroupSetup';
import CustomerGradeSetup from '@/features/parameters/setup-company/customer-grades/pages/CustomerGradeSetup';
import { CompanySetupPage } from '@/features/parameters/setup-company';
import BranchSetup from '@/features/parameters/setup-organization/branch/pages/BranchSetup';
import WarehouseSetup from '@/features/parameters/setup-organization/warehouse/pages/WarehouseSetup';
import { MenuManagement } from '@/features/menu';
import DepartmentSetup from '@/features/parameters/setup-organization/departments/pages/department';
import EmployeePage from '@/features/parameters/setup-organization/employees/pages/EmployeePage';
import CompanyLicensePage from '@/features/parameters/setup-organization/company-license';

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
  ReportReceiveExcelPage,
  ReportInventoryExcelPage,
  ReportTransferExcelPage,
  StockDesignStandardV4,
  StockExtrasHubPage,
} from '@/features/stock';
import { InquiryByConditionsPage, InquiryByReceivingDatePage, StockOnDatePage, VehicleStockQueryPage, InquirySellableStockPage, InquiryInTransitPage } from '@/features/inquiry';
import TabNavigation from '@/features/inquiry/layout/TabNavigation';
import NumberSetup from '@/features/parameters/setup-number/pages/numberSetup';
import VendorCompanySetup from '@/features/parameters/setup-company/vendor-companies/pages/VendorPage';
import { CustomerProfilePage } from '@/features/parameters/setup-sell/customer-profile';
import { NationalityPage } from '@/features/parameters/setup-sell/setup-nationality';
import { CareersPage } from '@/features/parameters/setup-scoring/setup-career';
import { ResidentialTypesPage } from '@/features/parameters/setup-scoring/setup-residential';
import InquiryDashboard from '@/pages/InquiryDashboard';
import { IdentificationCardsPage } from '@/features/parameters/setup-sell/setup-identification-cards';
import { ReportBuilderPage } from '@/features/report-builder';
import { IncomeRangesPage } from '@/features/parameters/setup-scoring/setup-income';
import { AgeRangesPage } from '@/features/parameters/setup-scoring/setup-age-ranges';
import MaritalStatusesPage from '@/features/parameters/setup-scoring/setup-marital-statuses/pages/maritalStatusesPage';
import { CollateralsPage } from '@/features/parameters/setup-scoring/setup-collateral';
import { ActivitiesPage } from '@/features/parameters/setup-scoring/setup-activity';
import { CampaignsPage } from '@/features/parameters/setup-sell/setup-campaigns';
import { ContractStatuses } from '@/features/parameters/setup-sell/setup-contract-statuses';
import { CollectionZones } from '@/features/parameters/setup-sell/setup-collection-zones';
import { OtherWorkPage } from '@/features/parameters/setup-sell/setup-other-work';
import { ExpenseEntryPage } from '@/features/parameters/setup-sell/setup-expense-entries';
import { DocumentAttachmentPage } from '@/features/parameters/setup-sell/setup-document-attachments';
import { RejectionReasonPage } from '@/features/parameters/setup-rejection-reasons';
import { DepositTypesPage } from '@/features/parameters/setup-sell/setup-deposit-types';
import PaymentTypeSetup from '@/features/parameters/setup-finance/finance-types';
import { PaymentItemSetup } from '@/features/parameters/setup-finance/finance-payment';
import { SystemStatusPage, ModuleHealthPage } from '@/features/system-monitor';
import { BankPage } from '@/features/parameters/setup-finance/finance-bank';
import PassBookPage from '@/features/parameters/setup-finance/finance-passbook/pages/PassBookPage';
import { ReturnedCheckReasonPage } from '@/features/parameters/setup-finance/finance-returned-check-reason';
import { CashierRegisterPage } from '@/features/parameters/setup-finance/finance-cashier';
import { MovedSystemDataPage } from '@/features/sales/sales-inquiry/moved-system-data/pages/MovedSystemDataPage';
import { CustomerHistoryPage } from '@/features/sales/sales-inquiry/customer-history';
import { GuarantorHistoryPage } from '@/features/sales/sales-inquiry/guarantor-history';
import { CustomerGroupPage } from '@/features/sales/sales-inquiry/customer-group/pages/CustomerGroupPage';
import { CanceledContractPage } from '@/features/sales/sales-inquiry/canceled-contract/pages/CanceledContractPage';
import { SalesLayout, SalesBookingPage, SalesOrderPage, SalesHistoryPage } from '@/features/sales';
import { SalesFinancePage } from '@/features/sales/sales-finance';
import { SalesEditInstallmentPage, SalesInstallmentContractPage, SalesInstallmentCreditApprovalPage, SalesInstallmentCreditRequestPage } from '@/features/sales/sales-installment';
import { SalesAgentPage } from '@/features/sales/sales-agent';
import MonthlyIncomeRecordPage from '@/features/sales/seles-incomecontract/pages/MonthlyIncomeRecordPage';
import CustomerPage from '@/features/sales/customer/pages/Customerpage';
import { SalesReport } from '@/features/sales/sales-report/pages/SalesReportPage';

import BookingReservationReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservationReport';
import BookingNoChassisReport from '@/features/sales/sales-report/pages/ReportBooking/BookingNoChassisReport';
import BookingReservedReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservedReport';
import BookingUnsoldReport from '@/features/sales/sales-report/pages/ReportBooking/BookingUnsoldReport';

import CheckAgentReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckAgenReport';
import CheckFinanceReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckFinanceReport';
import CheckGuarantorReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckGuarantorReport';
import CheckInstallmentReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckInstallmentReport';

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
import PremiumsWithdrawalPage from '@/features/premiums/gift-spare/withdrawal/PremiumsWithdrawalPage';
import PremiumsPriceUpdatePage from '@/features/premiums/product/price-update/PremiumsPriceUpdatePage';
import InventoryDepreciationPage from '@/features/premiums/product/depreciation/pages/InventoryDepreciationPage';
import PremiumsReturnVendorPage from '@/features/premiums/product/return-vendor/PremiumsReturnVendorPage';
import PremiumsReceivedCostPage from '@/features/premiums/product/received-cost/pages/PremiumsReceivedCostPage';
import PremiumsRetroactiveTaxPage from '@/features/premiums/product/retroactive-tax/PremiumsRetroactiveTaxPage';
import WarehouseStatusPage from '@/features/premiums/gift-spare/warehouse-status/pages/WarehouseStatusPage';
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
import RBACWorkspace from '@/features/rbac/page';
import { DawnpayPage } from '@/features/sales/sales-tools/dawnpay';
import StandardPriceChange from '@/features/parameters/setup-product/product-standard-price/pages/StandardPriceChange';
import GiftStockPage from '@/features/parameters/setup-gift/gift-stock/pages/GiftStockPage';
import ProductMasterList from '@/features/parameters/setup-gift/product-master-list/pages/ProductMasterList';
import TransmissionPage from '@/features/parameters/setup-product/setup-transmission/pages/TransmissionPage';
import { CommissionPage } from '@/features/parameters/setup-sell/setup-commission';
import { DownPaymentPage } from '@/features/parameters/setup-sell/setup-down-payment';
import UnitPage from '@/features/parameters/setup-system/setup-unit/pages/UnitPage';
import VatPage from '@/features/parameters/setup-system/setup-vat/pages/VatPage';
import VehicleSourcePage from '@/features/parameters/setup-product/product-vehicle-source/pages/vehicleSourcePage';
import SalesTypePage from '@/features/parameters/setup-sell/setup-sales-types/pages/SalesTypePage';
import BranchProductPage from '@/features/parameters/setup-gift/branch-product-master/pages/BranchProductPage';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route
        path="/login"
        element={<Login />}
      />
      <Route path="/report-builder" element={<ReportBuilderPage />} />

      {/* Public Playground Route */}
      <Route
        path="/design-standard-v4"
        element={<StockDesignStandardV4 />}
      />

      {/* Protected Routes - require login */}
      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        {/* Dashboard */}
        <Route
          path="dashboard"
          element={
            // <ProtectedModuleRoute>
            <Dashboard />
            // </ProtectedModuleRoute>
          }
        />

        {/* Motorcycles */}
        <Route
          path="motorcycles"
          element={
            <ProtectedModuleRoute>
              <MotorcycleList />
            </ProtectedModuleRoute>
          }
        />

        {/* Parameters & System Configuration */}
        <Route
          path="parameters"
          element={
            <ProtectedModuleRoute>
              <ParametersPage />
            </ProtectedModuleRoute>
          }
        >
          <Route index element={<Navigate to="/parameters/setup-product/product-type" replace />} />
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
          <Route path="setup-product/standard-price-change" element={<StandardPriceChange />} />
          <Route path="setup-gift" element={<Navigate to="/parameters/setup-gift/gift-stock" replace />} />
          <Route path="setup-gift/gift-stock" element={<GiftStockPage />} />
          <Route path="setup-product/transmission" element={<TransmissionPage />} />
          <Route path="setup-sell/setup-commission" element={<CommissionPage />} />
          <Route path="setup-sell/setup-down-payment" element={<DownPaymentPage />} />
          <Route path="setup-system/setup-unit" element={<UnitPage />} />
          <Route path="setup-system/setup-vat" element={<VatPage />} />
          <Route path="setup-product/vehicle-source" element={<VehicleSourcePage />} />
          <Route path="setup-sell/setup-sales-types" element={<SalesTypePage />} />
          <Route path="setup-gift/product-master-list" element={<ProductMasterList />} />
          <Route path="setup-gift/branch-product-master" element={<BranchProductPage />} />
        </Route>

        <Route path="menu-management" element={<MenuManagement />} />
        <Route path="setup-product" element={<ParametersPage />} />
<<<<<<< HEAD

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
        <Route
          path="stock"
          element={
            <ProtectedModuleRoute>
              <StockLayout />
            </ProtectedModuleRoute>
          }
        >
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
          <Route path="extras" element={<StockExtrasHubPage />} />
          <Route path="extras/cancel-log" element={<ReportCancelLogPage />} />
          <Route path="extras/design-standard" element={<StockDesignStandardV4 />} />
          <Route path="design-standard-v4" element={<StockDesignStandardV4 />} />
          <Route path="inquiry" element={<Navigate to="/inquiry-dashboard" replace />} />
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
          <Route path="calculate" element={<SalesCalculatePage />} />
          <Route path="history" element={<SalesHistoryPage />} />
          <Route path="sales-inquiry/customer-history" element={<CustomerHistoryPage />} />
          <Route path="sales-inquiry/guarantor-history" element={<GuarantorHistoryPage />} />
          <Route path="sales-inquiry/customer-group" element={<CustomerGroupPage />} />
          <Route path="sales-inquiry/canceled-contract" element={<CanceledContractPage />} />
          <Route path="sales-inquiry/moved-system-data" element={<MovedSystemDataPage />} />
          <Route path="report" element={<SalesReport />} />

          {/* Sales Report */}
          <Route path="sales-report/booking/received" element={<BookingReservationReport />} />
          <Route path="sales-report/booking/no-chassis" element={<BookingNoChassisReport />} />
          <Route path="sales-report/booking/reserved" element={<BookingReservedReport />} />
          <Route path="sales-report/booking/unsold" element={<BookingUnsoldReport />} />

          <Route path="sales-report/sale-check" element={<CheckOrderReport />} />
          <Route path="sales-report/sale-check/order" element={<CheckOrderReport />} />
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
          <Route path="tools/dawnpay" element={<DawnpayPage />} />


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
          <Route path="warehouse-status" element={<WarehouseStatusPage />} />
          <Route path="transfer" element={<WarehouseTransferPage />} />
          <Route path="in-transit" element={<InTransitItemsPage />} />
          <Route path="return-exchange" element={<PremiumsReturnPage />} />
          <Route path="return-vendor" element={<PremiumsReturnVendorPage />} />
          {/* <Route path="adjustment" element={<PremiumsAdjustmentPage />} /> */}
          <Route path="withdrawal" element={<PremiumsWithdrawalPage />} />
          {/* <Route path="backlog" element={<PremiumsBacklogPage />} /> */}
          <Route path="depreciation" element={<InventoryDepreciationPage />} />
          <Route path="price-update" element={<PremiumsPriceUpdatePage />} />
          <Route path="received-cost" element={<PremiumsReceivedCostPage />} />
          {/* <Route path="repair-cost" element={<PremiumsRepairCostPage />} /> */}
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
=======
        <Route path="setup-gift/product-master-list" element={<ProductMasterList />} />
        <Route path="setup-gift/branch-product-master" element={<BranchProductPage />} />
>>>>>>> b902a0d02688aa85fd6a149cc5ff77c2708bf140
      </Route>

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
      <Route
        path="stock"
        element={
          <ProtectedModuleRoute>
            <StockLayout />
          </ProtectedModuleRoute>
        }
      >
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
        <Route path="extras" element={<StockExtrasHubPage />} />
        <Route path="extras/cancel-log" element={<ReportCancelLogPage />} />
        <Route path="extras/design-standard" element={<StockDesignStandardV4 />} />
        <Route path="design-standard-v4" element={<StockDesignStandardV4 />} />
        <Route path="inquiry" element={<Navigate to="/inquiry-dashboard" replace />} />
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
        <Route path="mrr" element={<MonthlyIncomeRecordPage />} />
        <Route path="agents" element={<SalesAgentPage />} />
        <Route path="customers/new" element={<CustomerPage />} />
        <Route path="calculate" element={<SalesCalculatePage />} />
        <Route path="history" element={<SalesHistoryPage />} />
        <Route path="report" element={<SalesReport />} />

        {/* Sales Report */}
        <Route path="sales-report/booking/received" element={<BookingReservationReport />} />
        <Route path="sales-report/booking/no-chassis" element={<BookingNoChassisReport />} />
        <Route path="sales-report/booking/reserved" element={<BookingReservedReport />} />
        <Route path="sales-report/booking/unsold" element={<BookingUnsoldReport />} />

        <Route path="sales-report/sale-check" element={<CheckOrderReport />} />
        <Route path="sales-report/sale-check/order" element={<CheckOrderReport />} />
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
        <Route path="tools/dawnpay" element={<DawnpayPage />} />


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
        <Route path="warehouse-status" element={<WarehouseStatusPage />} />
        <Route path="transfer" element={<WarehouseTransferPage />} />
        <Route path="in-transit" element={<InTransitItemsPage />} />
        <Route path="return-exchange" element={<PremiumsReturnPage />} />
        <Route path="return-vendor" element={<PremiumsReturnVendorPage />} />
        {/* <Route path="adjustment" element={<PremiumsAdjustmentPage />} /> */}
        <Route path="withdrawal" element={<PremiumsWithdrawalPage />} />
        {/* <Route path="backlog" element={<PremiumsBacklogPage />} /> */}
        <Route path="depreciation" element={<InventoryDepreciationPage />} />
        <Route path="price-update" element={<PremiumsPriceUpdatePage />} />
        <Route path="received-cost" element={<PremiumsReceivedCostPage />} />
        {/* <Route path="repair-cost" element={<PremiumsRepairCostPage />} /> */}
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
  );
};

export default AppRoutes;
