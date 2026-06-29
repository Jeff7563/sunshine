import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { ProtectedRoute, ProtectedModuleRoute } from '@/features/auth';

const Login = lazy(() => import('@/features/auth/components/Login'));
const Dashboard = lazy(() => import('@/features/dashboard').then(m => ({ default: m.Dashboard })));
const CeoDashboardPage = lazy(() => import('@/features/ceo').then(m => ({ default: m.CeoDashboardPage })));
const MotorcycleList = lazy(() => import('@/features/motorcycles').then(m => ({ default: m.MotorcycleList })));
const ParametersPage = lazy(() => import('@/features/parameters/pages/ParametersPage'));
const ProductSetup = lazy(() => import('@/features/parameters/setup-product/product-type/pages/ProductSetup'));
const BrandSetup = lazy(() => import('@/features/parameters/setup-product/product-brand/pages/BrandSetup'));
const ModelSetup = lazy(() => import('@/features/parameters/setup-product/product-model/pages/ModelSetup'));
const SubModelSetup = lazy(() => import('@/features/parameters/setup-product/product-model/pages/SubModelSetup'));
const StyleSetup = lazy(() => import('@/features/parameters/setup-product/product-style/pages/StyleSetup'));
const ColorSetup = lazy(() => import('@/features/parameters/setup-product/product-color/pages/ColorSetup'));
const SizeSetup = lazy(() => import('@/features/parameters/setup-product/product-size/pages/SizeSetup'));
const PriceSetup = lazy(() => import('@/features/parameters/setup-product/product-price/pages/PriceSetup'));
const ConditionsSetup = lazy(() => import('@/features/parameters/setup-product/product-conditions/pages/ConditionsSetup'));
const GradesSetup = lazy(() => import('@/features/parameters/setup-product/product-grades/pages/GradesSetup'));
const ProductSetupWizard = lazy(() => import('@/features/parameters/setup-product/pages/ProductSetupWizard'));
const StatusSetup = lazy(() => import('@/features/parameters/setup-all-status/product-status/pages/StatusSetup'));
const InsuranceSetup = lazy(() => import('@/features/parameters/setup-company/insurance-companies/pages/InsuranceSetup'));
const InsuranceTypesPage = lazy(() => import('@/features/parameters/setup-company').then(m => ({ default: m.InsuranceTypesPage })));
const FinanceSetup = lazy(() => import('@/features/parameters/setup-company/finance-companies/pages/FinanceSetup'));
const CreditorProfileSetup = lazy(() => import('@/features/parameters/setup-company/creditor-profiles/pages/CreditorProfileSetup'));
const NamePrefixSetup = lazy(() => import('@/features/parameters/setup-company/name-prefixes/pages/NamePrefixSetup'));
const CustomerGroupSetup = lazy(() => import('@/features/parameters/setup-company/customer-groups/pages/CustomerGroupSetup'));
const CustomerGradeSetup = lazy(() => import('@/features/parameters/setup-company/customer-grades/pages/CustomerGradeSetup'));
const CompanySetupPage = lazy(() => import('@/features/parameters/setup-company').then(m => ({ default: m.CompanySetupPage })));
const CompanyPrefixPage = lazy(() => import('@/features/parameters/setup-company').then(m => ({ default: m.CompanyPrefixPage })));
const BranchSetup = lazy(() => import('@/features/parameters/setup-organization/branch/pages/BranchSetup'));
const WarehouseSetup = lazy(() => import('@/features/parameters/setup-organization/warehouse/pages/WarehouseSetup'));
const WarehouseTypeSetup = lazy(() => import('@/features/parameters/setup-organization/warehouse-type/pages/WarehouseTypeSetup'));
const MenuManagement = lazy(() => import('@/features/menu').then(m => ({ default: m.MenuManagement })));
const CompanyLicensePage = lazy(() => import('@/features/parameters/setup-organization/company-license'));

const StockLayout = lazy(() => import('@/features/stock').then(m => ({ default: m.StockLayout })));
const StockReceivePage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockReceivePage })));
const StockCostPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockCostPage })));
const CostHistoryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.CostHistoryPage })));
const StockRepairPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockRepairPage })));
const RepairHistoryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.RepairHistoryPage })));
const StockTransferPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockTransferPage })));
const TransferWarehousePage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferWarehousePage })));
const TransferReceivingPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferReceivingPage })));
const TransferHistoryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferHistoryPage })));
const TransferImportPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferImportPage })));
const TransferReportCheckPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferReportCheckPage })));
const TransferReportAccountPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferReportAccountPage })));
const TransferApprovalPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferApprovalPage })));
const TransferInquiryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.TransferInquiryPage })));
const VehicleEditDetailPage = lazy(() => import('@/features/stock').then(m => ({ default: m.VehicleEditDetailPage })));
const VehicleEditChassisPage = lazy(() => import('@/features/stock').then(m => ({ default: m.VehicleEditChassisPage })));
const RecallHQPage = lazy(() => import('@/features/stock').then(m => ({ default: m.RecallHQPage })));
const RetroactiveTaxInvoicePage = lazy(() => import('@/features/stock').then(m => ({ default: m.RetroactiveTaxInvoicePage })));
const ReportReceiveCostPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportReceiveCostPage })));
const ReportInventoryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportInventoryPage })));
const ReportReceiveSummaryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportReceiveSummaryPage })));
const ReportCancelLogPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportCancelLogPage })));
const ReportInTransitPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportInTransitPage })));
const ReportReceiveTransferPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportReceiveTransferPage })));
const ReportTransferByChassisPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportTransferByChassisPage })));
const ReportTransferWarehousePage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportTransferWarehousePage })));
const StockReportHubPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockReportHubPage })));
const ReportReceiveExcelPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportReceiveExcelPage })));
const ReportInventoryExcelPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportInventoryExcelPage })));
const ReportTransferExcelPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReportTransferExcelPage })));
const StockExtrasHubPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockExtrasHubPage })));
const VehicleShiftPage = lazy(() => import('@/features/stock').then(m => ({ default: m.VehicleShiftPage })));
const StockDashboardPage = lazy(() => import('@/features/stock').then(m => ({ default: m.StockDashboardPage })));
const ReceiveHistoryPage = lazy(() => import('@/features/stock').then(m => ({ default: m.ReceiveHistoryPage })));

const InquiryByConditionsPage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.InquiryByConditionsPage })));
const InquiryByReceivingDatePage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.InquiryByReceivingDatePage })));
const StockOnDatePage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.StockOnDatePage })));
const VehicleStockQueryPage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.VehicleStockQueryPage })));
const InquirySellableStockPage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.InquirySellableStockPage })));
const InquiryInTransitPage = lazy(() => import('@/features/inquiry').then(m => ({ default: m.InquiryInTransitPage })));
const TabNavigation = lazy(() => import('@/features/inquiry/layout/TabNavigation'));

const PrefixDocOsPage = lazy(() => import('@/features/parameters/setup-document/pages/PrefixDocOsPage'));
const VendorCompanySetup = lazy(() => import('@/features/parameters/setup-company/vendor-companies/pages/VendorPage'));
const CustomerProfilePage = lazy(() => import('@/features/parameters/setup-sell/customer-profile').then(m => ({ default: m.CustomerProfilePage })));
const NationalityPage = lazy(() => import('@/features/parameters/setup-sell/setup-nationality').then(m => ({ default: m.NationalityPage })));
const CareersPage = lazy(() => import('@/features/parameters/setup-scoring/setup-career').then(m => ({ default: m.CareersPage })));
const ResidentialTypesPage = lazy(() => import('@/features/parameters/setup-scoring/setup-residential').then(m => ({ default: m.ResidentialTypesPage })));
const InquiryDashboard = lazy(() => import('@/pages/InquiryDashboard'));
const IdentificationCardsPage = lazy(() => import('@/features/parameters/setup-sell/setup-identification-cards').then(m => ({ default: m.IdentificationCardsPage })));
const ReportBuilderPage = lazy(() => import('@/features/report-builder').then(m => ({ default: m.ReportBuilderPage })));
const IncomeRangesPage = lazy(() => import('@/features/parameters/setup-scoring/setup-income').then(m => ({ default: m.IncomeRangesPage })));
const AgeRangesPage = lazy(() => import('@/features/parameters/setup-scoring/setup-age-ranges').then(m => ({ default: m.AgeRangesPage })));
const MaritalStatusesPage = lazy(() => import('@/features/parameters/setup-scoring/setup-marital-statuses/pages/maritalStatusesPage'));
const CollateralsPage = lazy(() => import('@/features/parameters/setup-scoring/setup-collateral').then(m => ({ default: m.CollateralsPage })));
const ActivitiesPage = lazy(() => import('@/features/parameters/setup-scoring/setup-activity').then(m => ({ default: m.ActivitiesPage })));
const CampaignsPage = lazy(() => import('@/features/parameters/setup-sell/setup-campaigns').then(m => ({ default: m.CampaignsPage })));
const ContractStatuses = lazy(() => import('@/features/parameters/setup-sell/setup-contract-statuses').then(m => ({ default: m.ContractStatuses })));
const CollectionZones = lazy(() => import('@/features/parameters/setup-sell/setup-collection-zones').then(m => ({ default: m.CollectionZones })));
const OtherWorkPage = lazy(() => import('@/features/parameters/setup-sell/setup-other-work').then(m => ({ default: m.OtherWorkPage })));
const ExpenseEntryPage = lazy(() => import('@/features/parameters/setup-sell/setup-expense-entries').then(m => ({ default: m.ExpenseEntryPage })));
const DocumentAttachmentPage = lazy(() => import('@/features/parameters/setup-sell/setup-document-attachments').then(m => ({ default: m.DocumentAttachmentPage })));
const RejectionReasonPage = lazy(() => import('@/features/parameters/setup-rejection-reasons').then(m => ({ default: m.RejectionReasonPage })));
const DepositTypesPage = lazy(() => import('@/features/parameters/setup-sell/setup-deposit-types').then(m => ({ default: m.DepositTypesPage })));
const PaymentTypeSetup = lazy(() => import('@/features/parameters/setup-finance/finance-types'));
const PaymentItemSetup = lazy(() => import('@/features/parameters/setup-finance/finance-payment').then(m => ({ default: m.PaymentItemSetup })));
const ModuleHealthPage = lazy(() => import('@/features/system-monitor').then(m => ({ default: m.ModuleHealthPage })));
const AuditLogsPage = lazy(() => import('@/features/system-monitor').then(m => ({ default: m.AuditLogsPage })));
const BankPage = lazy(() => import('@/features/parameters/setup-finance/finance-bank').then(m => ({ default: m.BankPage })));
const PassBookPage = lazy(() => import('@/features/parameters/setup-finance/finance-passbook/pages/PassBookPage'));
const ReturnedCheckReasonPage = lazy(() => import('@/features/parameters/setup-finance/finance-returned-check-reason').then(m => ({ default: m.ReturnedCheckReasonPage })));
const InterestRatesPage = lazy(() => import('@/features/parameters/setup-finance/interest-rates/pages/InterestRatesPage'));
const PenaltyRatesPage = lazy(() => import('@/features/parameters/setup-finance/penalty-rates/pages/PenaltyRatesPage'));
const CashierRegisterPage = lazy(() => import('@/features/parameters/setup-finance/finance-cashier').then(m => ({ default: m.CashierRegisterPage })));
const WebSetupPage = lazy(() => import('@/features/parameters/setup-web').then(m => ({ default: m.WebSetupPage })));
const WebSetupListPage = lazy(() => import('@/features/parameters/setup-web').then(m => ({ default: m.WebSetupListPage })));

import { MovedSystemDataPage } from '@/features/sales/sales-inquiry/moved-system-data/pages/MovedSystemDataPage';
import MoveDataRecordPage from '@/features/sales/sales-transfer/pages/MoveDataRecordPage';
import MoveDataDashboard from '@/features/sales/sales-transfer/pages/MoveDataDashboard';
import { CustomerHistoryPage } from '@/features/sales/sales-inquiry/customer-history';
import { GuarantorHistoryPage } from '@/features/sales/sales-inquiry/guarantor-history';
import { CustomerGroupPage } from '@/features/sales/sales-inquiry/customer-group/pages/CustomerGroupPage';
import { CanceledContractPage } from '@/features/sales/sales-inquiry/canceled-contract/pages/CanceledContractPage';
import { SalesLayout, SalesBookingPage, SalesOrderPage, SalesHistoryPage, SalesTransactionPage, SalesTransactionDetailPage } from '@/features/sales';
import BookingHistoryPage from '@/features/sales/sales-booking/pages/BookingHistoryPage';
import OrderDashboardPage from '@/features/sales/sales-order/pages/OrderDashboardPage';
import BookingApprovalPage from '@/features/sales/sales-booking-approval/pages/BookingApprovalPage';
import SalesBookingRefundPage from '@/features/sales/sales-booking-refund/pages/SalesBookingRefundPage';
import BookingRefundApprovalPage from '@/features/sales/sales-booking-refund-approval/pages/BookingRefundApprovalPage';
import BookingDashboardPage from '@/features/sales/sales-booking/pages/BookingDashboardPage';
import { DepositReceiptPage } from '@/features/sales/sales-deposit-receipt/pages/DepositReceiptPage';
import { SalesFinancePage } from '@/features/sales/sales-finance';
import SalesDashboardPage from '@/features/sales/sales-dashboard/pages/SalesDashboardPage';
import { SalesEditInstallmentPage, SalesInstallmentContractPage, SalesInstallmentCreditApprovalPage, SalesInstallmentCreditRequestPage, SalesInstallmentCreditInquiryPage } from '@/features/sales/sales-installment';
import SalesHirePurchaseRequestPage from '@/features/sales/sales-installment/pages/SalesHirePurchaseRequestPage';
import PurchaseRequestPage from '@/features/sales/purchase-request/pages/PurchaseRequestPage';

import CashSalesForm from '@/features/sales/cash-sales/pages/CashSalesForm';
import FinanceSalesForm from '@/features/sales/finance-sales/pages/FinanceSalesForm';
import { SalesAgentPage } from '@/features/sales/sales-agent';
import MonthlyIncomeRecordPage from '@/features/sales/sales-incomecontract/pages/MonthlyIncomeRecordPage';
import MonthlyIncomeDashboard from '@/features/sales/sales-incomecontract/components/IncomeContract/MonthlyIncomeDashboard';
import CustomerPage from '@/features/sales/customer/pages/Customerpage';
import { SalesReport } from '@/features/sales/sales-report/pages/SalesReportPage';

import BookingReservationReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservationReport';
import BookingNoChassisReport from '@/features/sales/sales-report/pages/ReportBooking/BookingNoChassisReport';
import QuotationPage from '@/features/sales/quotation/pages/QuotationPage';
import QuotationDashboardPage from '@/features/sales/quotation/pages/QuotationDashboardPage';
import BookingReservedReport from '@/features/sales/sales-report/pages/ReportBooking/BookingReservedReport';
import BookingUnsoldReport from '@/features/sales/sales-report/pages/ReportBooking/BookingUnsoldReport';
import PriceEvaluationRequestPage from '@/features/sales/sales-valuation/pages/PriceEvaluationRequestPage';
import ValuationRequestHistoryPage from '@/features/sales/sales-valuation/pages/ValuationRequestHistoryPage';
import PriceEvaluationRecordPage from '@/features/sales/sales-valuation/pages/PriceEvaluationRecordPage';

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

import { FinanceLayout, FinancePaymentPage, AccountReceivableSetupPage } from '@/features/finance';

import SalesCalculatePage from '@/features/sales/components/salepricecalculator';
import CheckOrderReport from '@/features/sales/sales-report/pages/ReportSaleCheck/CheckOrderReport';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import GiftSpareStockPage from '@/features/premiums/gift-spare/stock/GiftSpareStockPage';
import PremiumsLayout from '@/features/premiums/layout/PremiumsLayout';
import PremiumsReceivePage from '@/features/premiums/product/receive/pages/PremiumsReceivePage';
import WarehouseTransferPage from '@/features/premiums/transfer/warehouse/WarehouseTransferPage';
import InTransitItemsPage from '@/features/premiums/transfer/in-transit/InTransitItemsPage';
import ReturnExchangePage from '@/features/premiums/product/return/return-exchange/pages/ReturnExchangePage';import PremiumsReturnPage from '@/features/premiums/product/return/pages/PremiumsReturnPage';import PremiumsReturnApprovePage from '@/features/premiums/product/return/pages/PremiumsReturnApprovePage';
import PickingSlipPage from '@/features/premiums/gift-spare/picking-slip/pages/PickingSlipPage';
import ServiceReturnPage from '@/features/premiums/gift-spare/service-return/pages/ServiceReturnPage';
import PremiumsWithdrawalPage from '@/features/premiums/gift-spare/withdrawal/PremiumsWithdrawalPage';
import EquipmentGiftWithdrawalPage from '@/features/premiums/gift-spare/withdrawal/pages/EquipmentGiftWithdrawalPage';
import PremiumsPriceUpdatePage from '@/features/premiums/product/price-update/PremiumsPriceUpdatePage';
import InventoryDepreciationPage from '@/features/premiums/product/depreciation/pages/InventoryDepreciationPage';
import PremiumsReturnVendorPage from '@/features/premiums/product/return-vendor/PremiumsReturnVendorPage';
import PremiumsQuotationPage from '@/features/premiums/quotation/QuotationPage';
import CreditNotePage from '@/features/premiums/credit-note/pages/CreditNotePage';
import WarehouseStatusPage from '@/features/premiums/gift-spare/warehouse-status/pages/WarehouseStatusPage';
import PremiumsAdjustmentPage from '@/features/premiums/product/adjustment/pages/PremiumsAdjustmentPage';
import PremiumsTaxInvoiceStockCutPage from '@/features/premiums/product/return/tax-invoice/pages/PremiumsTaxInvoiceStockCutPage';
import PremiumsBacklogPage from '@/features/premiums/product/backlog/pages/PremiumsBacklogPage';
import ProductManagementPage from '@/features/premiums/product-management/pages/ProductManagementPage';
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
import SegmentPage from '@/features/parameters/setup-product/setup-segment/pages/SegmentPage';
import { CommissionPage } from '@/features/parameters/setup-sell/setup-commission';
import { DownPaymentPage } from '@/features/parameters/setup-sell/setup-down-payment';
import UnitPage from '@/features/parameters/setup-system/setup-unit/pages/UnitPage';
import VatPage from '@/features/parameters/setup-system/setup-vat/pages/VatPage';
import VehicleSourcePage from '@/features/parameters/setup-product/product-vehicle-source/pages/vehicleSourcePage';
import SalesTypePage from '@/features/parameters/setup-sell/setup-sales-types/pages/SalesTypePage';
import BranchProductPage from '@/features/parameters/setup-gift/branch-product-master/pages/BranchProductPage';
import WholesaleCostAdjustmentPage from '@/features/sales/sales-tools/wholesale/pages/WholesaleCostAdjustment';

import EfratePage from '@/features/sales/sales-enhance/pages/EfratePage';
import PendingReviewPage from '@/features/sales/checker-site-visit/supervisor-view/pages/PendingReviewPage';
import RiskAssignmentPage from '@/features/sales/checker-site-visit/supervisor-view/pages/RiskAssignmentPage';
import MySiteVisitTasksPage from '@/features/sales/checker-site-visit/field-staff-view/pages/MySiteVisitTasksPage';
import SiteVisitSubmitPage from '@/features/sales/checker-site-visit/field-staff-view/pages/SiteVisitSubmitPage';
import DamagedPartPage from '@/features/parameters/setup-system/setup-damaged-part/pages/damagedPartPage';
import ReturnTypePage from '@/features/parameters/setup-gift/return-type/pages/ReturnTypePage';
import ProductGroupPage from '@/features/parameters/setup-product/product-group';
import TransferStatusPage from '@/features/parameters/setup-all-status/transfe-status/pages/TransferStatusPage';
import DocumentStatusPage from '@/features/parameters/setup-all-status/document-status/pages/DocumentStatusPage';
import { NewSalesStatusPage } from '@/features/parameters/setup-all-status/new-sales-status';
import { BackorderPremiumStatusPage } from '@/features/parameters/setup-all-status/backorder-premium-status';
import  MasterPromotionStatusPage  from '@/features/parameters/setup-all-status/master-promotion-status';
import FreebieTypePage from '@/features/parameters/setup-gift/freebie-type';
import {AccessoryTypePage} from '@/features/parameters/setup-gift/accessory-type';
import { FreebieGroupPage } from '@/features/parameters/setup-gift/freebie-group';
import { PartGroup } from '@/features/parameters/setup-gift/part-group';
const MovedSystemDataPage = lazy(() => import('@/features/sales/sales-inquiry/moved-system-data/pages/MovedSystemDataPage').then(m => ({ default: m.MovedSystemDataPage })));
const MoveDataRecordPage = lazy(() => import('@/features/sales/sales-transfer/pages/MoveDataRecordPage'));
const MoveDataDashboard = lazy(() => import('@/features/sales/sales-transfer/pages/MoveDataDashboard'));
const CustomerHistoryPage = lazy(() => import('@/features/sales/sales-inquiry/customer-history').then(m => ({ default: m.CustomerHistoryPage })));
const GuarantorHistoryPage = lazy(() => import('@/features/sales/sales-inquiry/guarantor-history').then(m => ({ default: m.GuarantorHistoryPage })));
const CustomerGroupPage = lazy(() => import('@/features/sales/sales-inquiry/customer-group/pages/CustomerGroupPage').then(m => ({ default: m.CustomerGroupPage })));
const CanceledContractPage = lazy(() => import('@/features/sales/sales-inquiry/canceled-contract/pages/CanceledContractPage').then(m => ({ default: m.CanceledContractPage })));
const SalesLayout = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesLayout })));
const SalesBookingPage = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesBookingPage })));
const SalesOrderPage = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesOrderPage })));
const SalesHistoryPage = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesHistoryPage })));
const SalesTransactionPage = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesTransactionPage })));
const SalesTransactionDetailPage = lazy(() => import('@/features/sales').then(m => ({ default: m.SalesTransactionDetailPage })));
const BookingHistoryPage = lazy(() => import('@/features/sales/sales-booking/pages/BookingHistoryPage'));
const OrderDashboardPage = lazy(() => import('@/features/sales/sales-order/pages/OrderDashboardPage'));
const BookingApprovalPage = lazy(() => import('@/features/sales/sales-booking-approval/pages/BookingApprovalPage'));
const SalesBookingRefundPage = lazy(() => import('@/features/sales/sales-booking-refund/pages/SalesBookingRefundPage'));
const BookingRefundApprovalPage = lazy(() => import('@/features/sales/sales-booking-refund-approval/pages/BookingRefundApprovalPage'));
const BookingDashboardPage = lazy(() => import('@/features/sales/sales-booking/pages/BookingDashboardPage'));
const DepositReceiptPage = lazy(() => import('@/features/sales/sales-deposit-receipt/pages/DepositReceiptPage').then(m => ({ default: m.DepositReceiptPage })));
const SalesFinancePage = lazy(() => import('@/features/sales/sales-finance').then(m => ({ default: m.SalesFinancePage })));
const SalesDashboardPage = lazy(() => import('@/features/sales/sales-dashboard/pages/SalesDashboardPage'));
const SalesEditInstallmentPage = lazy(() => import('@/features/sales/sales-installment').then(m => ({ default: m.SalesEditInstallmentPage })));
const SalesInstallmentContractPage = lazy(() => import('@/features/sales/sales-installment').then(m => ({ default: m.SalesInstallmentContractPage })));
const SalesInstallmentCreditApprovalPage = lazy(() => import('@/features/sales/sales-installment').then(m => ({ default: m.SalesInstallmentCreditApprovalPage })));
const SalesInstallmentCreditRequestPage = lazy(() => import('@/features/sales/sales-installment').then(m => ({ default: m.SalesInstallmentCreditRequestPage })));
const SalesInstallmentCreditInquiryPage = lazy(() => import('@/features/sales/sales-installment').then(m => ({ default: m.SalesInstallmentCreditInquiryPage })));
const SalesHirePurchaseRequestPage = lazy(() => import('@/features/sales/sales-installment/pages/SalesHirePurchaseRequestPage'));
const CashSalesForm = lazy(() => import('@/features/sales/cash-sales/pages/CashSalesForm'));
const FinanceSalesForm = lazy(() => import('@/features/sales/finance-sales/pages/FinanceSalesForm'));
const SalesAgentPage = lazy(() => import('@/features/sales/sales-agent').then(m => ({ default: m.SalesAgentPage })));
const MonthlyIncomeRecordPage = lazy(() => import('@/features/sales/sales-incomecontract/pages/MonthlyIncomeRecordPage'));
const MonthlyIncomeDashboard = lazy(() => import('@/features/sales/sales-incomecontract/components/IncomeContract/MonthlyIncomeDashboard'));
const CustomerPage = lazy(() => import('@/features/sales/customer/pages/Customerpage'));
const SalesReport = lazy(() => import('@/features/sales/sales-report/pages/SalesReportPage').then(m => ({ default: m.SalesReport })));
const BookingReservationReport = lazy(() => import('@/features/sales/sales-report/pages/ReportBooking/BookingReservationReport'));
const BookingNoChassisReport = lazy(() => import('@/features/sales/sales-report/pages/ReportBooking/BookingNoChassisReport'));
const QuotationPage = lazy(() => import('@/features/sales/quotation/pages/QuotationPage'));
const QuotationDashboardPage = lazy(() => import('@/features/sales/quotation/pages/QuotationDashboardPage'));
const PurchaseRequestPage = lazy(() => import('@/features/sales/purchase-request/pages/PurchaseRequestPage'));
const BookingReservedReport = lazy(() => import('@/features/sales/sales-report/pages/ReportBooking/BookingReservedReport'));
const BookingUnsoldReport = lazy(() => import('@/features/sales/sales-report/pages/ReportBooking/BookingUnsoldReport'));
const PriceEvaluationRequestPage = lazy(() => import('@/features/sales/sales-valuation/pages/PriceEvaluationRequestPage'));
const ValuationRequestHistoryPage = lazy(() => import('@/features/sales/sales-valuation/pages/ValuationRequestHistoryPage'));
const PriceEvaluationRecordPage = lazy(() => import('@/features/sales/sales-valuation/pages/PriceEvaluationRecordPage'));
const CheckAgentReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleCheck/CheckAgenReport'));
const CheckFinanceReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleCheck/CheckFinanceReport'));
const CheckGuarantorReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleCheck/CheckGuarantorReport'));
const CheckInstallmentReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleCheck/CheckInstallmentReport'));
const AuditAgentReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleAudit/AuditAgenReport'));
const AuditFinanceReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleAudit/AuditFunanceReport'));
const AuditInstallmentReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleAudit/AuditInstallmentReport'));
const AuditOrderReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleAudit/AuditOrderReport'));
const SumBankReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSummarize/SumBankReport'));
const SumIncomeReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSummarize/SumIncomeReport'));
const CustomerHistoryReport = lazy(() => import('@/features/sales/sales-report/pages/ReportCustomer/CustomerHistoryReport'));
const CustomerPassReport = lazy(() => import('@/features/sales/sales-report/pages/ReportCustomer/CustomerPassReport'));
const OtherApproveReport = lazy(() => import('@/features/sales/sales-report/pages/ReportOther/OtherApproveReport'));
const OtherEquipmentReport = lazy(() => import('@/features/sales/sales-report/pages/ReportOther/OtherEquipmentReport'));
const OtherLogoutReport = lazy(() => import('@/features/sales/sales-report/pages/ReportOther/OtherLogoutReport'));
const OtherStatusReport = lazy(() => import('@/features/sales/sales-report/pages/ReportOther/OtherStatusReport'));
const CheckOrderReport = lazy(() => import('@/features/sales/sales-report/pages/ReportSaleCheck/CheckOrderReport'));
const SalesCalculatePage = lazy(() => import('@/features/sales/components/salepricecalculator'));
const DawnpayPage = lazy(() => import('@/features/sales/sales-tools/dawnpay').then(m => ({ default: m.DawnpayPage })));
const WholesaleCostAdjustmentPage = lazy(() => import('@/features/sales/sales-tools/wholesale/pages/WholesaleCostAdjustment'));
const EfratePage = lazy(() => import('@/features/sales/sales-enhance/pages/EfratePage'));
const PendingReviewPage = lazy(() => import('@/features/sales/checker-site-visit/supervisor-view/pages/PendingReviewPage'));
const RiskAssignmentPage = lazy(() => import('@/features/sales/checker-site-visit/supervisor-view/pages/RiskAssignmentPage'));
const MySiteVisitTasksPage = lazy(() => import('@/features/sales/checker-site-visit/field-staff-view/pages/MySiteVisitTasksPage'));
const SiteVisitSubmitPage = lazy(() => import('@/features/sales/checker-site-visit/field-staff-view/pages/SiteVisitSubmitPage'));

const FinanceLayout = lazy(() => import('@/features/finance').then(m => ({ default: m.FinanceLayout })));
const FinancePaymentPage = lazy(() => import('@/features/finance').then(m => ({ default: m.FinancePaymentPage })));
const AccountReceivableSetupPage = lazy(() => import('@/features/finance').then(m => ({ default: m.AccountReceivableSetupPage })));

const SalesPromotionPage = lazy(() => import('@/features/premiums/sales/SalesPromotionPage'));
const ProductSalesPage = lazy(() => import('@/features/premiums/sales/ProductSalesPage'));
const GiftSpareStockPage = lazy(() => import('@/features/premiums/gift-spare/stock/GiftSpareStockPage'));
const PremiumsLayout = lazy(() => import('@/features/premiums/layout/PremiumsLayout'));
const PremiumsReceivePage = lazy(() => import('@/features/premiums/product/receive/pages/PremiumsReceivePage'));
const WarehouseTransferPage = lazy(() => import('@/features/premiums/transfer/warehouse/WarehouseTransferPage'));
const InTransitItemsPage = lazy(() => import('@/features/premiums/transfer/in-transit/InTransitItemsPage'));
const ReturnExchangePage = lazy(() => import('@/features/premiums/product/return/return-exchange/pages/ReturnExchangePage'));
const PremiumsReturnPage = lazy(() => import('@/features/premiums/product/return/pages/PremiumsReturnPage'));
const PremiumsReturnApprovePage = lazy(() => import('@/features/premiums/product/return/pages/PremiumsReturnApprovePage'));
const PickingSlipPage = lazy(() => import('@/features/premiums/gift-spare/picking-slip/pages/PickingSlipPage'));
const ServiceReturnPage = lazy(() => import('@/features/premiums/gift-spare/service-return/pages/ServiceReturnPage'));
const PremiumsWithdrawalPage = lazy(() => import('@/features/premiums/gift-spare/withdrawal/PremiumsWithdrawalPage'));
const EquipmentGiftWithdrawalPage = lazy(() => import('@/features/premiums/gift-spare/withdrawal/pages/EquipmentGiftWithdrawalPage'));
const PremiumsPriceUpdatePage = lazy(() => import('@/features/premiums/product/price-update/PremiumsPriceUpdatePage'));
const InventoryDepreciationPage = lazy(() => import('@/features/premiums/product/depreciation/pages/InventoryDepreciationPage'));
const PremiumsReturnVendorPage = lazy(() => import('@/features/premiums/product/return-vendor/PremiumsReturnVendorPage'));
const PremiumsQuotationPage = lazy(() => import('@/features/premiums/quotation/QuotationPage'));
const CreditNotePage = lazy(() => import('@/features/premiums/credit-note/pages/CreditNotePage'));
const WarehouseStatusPage = lazy(() => import('@/features/premiums/gift-spare/warehouse-status/pages/WarehouseStatusPage'));
const PremiumsAdjustmentPage = lazy(() => import('@/features/premiums/product/adjustment/pages/PremiumsAdjustmentPage'));
const PremiumsTaxInvoiceStockCutPage = lazy(() => import('@/features/premiums/product/return/tax-invoice/pages/PremiumsTaxInvoiceStockCutPage'));
const PremiumsBacklogPage = lazy(() => import('@/features/premiums/product/backlog/pages/PremiumsBacklogPage'));
const ProductManagementPage = lazy(() => import('@/features/premiums/product-management/pages/ProductManagementPage'));
const BrandSetupPage = lazy(() => import('@/features/premiums/setup').then(m => ({ default: m.BrandSetupPage })));
const ProductGroupSetupPage = lazy(() => import('@/features/premiums/setup').then(m => ({ default: m.ProductGroupSetupPage })));
const ProductMasterPage = lazy(() => import('@/features/premiums/setup').then(m => ({ default: m.ProductMasterPage })));
const ProductBranchSetupPage = lazy(() => import('@/features/premiums/setup').then(m => ({ default: m.ProductBranchSetupPage })));
const ReceiveReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.ReceiveReportPage })));
const StockBalanceReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.StockBalanceReportPage })));
const MovementReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.MovementReportPage })));
const TransferReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.TransferReportPage })));
const GiveawaySalesReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.GiveawaySalesReportPage })));
const ReturnExchangeReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.ReturnExchangeReportPage })));
const AdjustmentReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.AdjustmentReportPage })));
const NonMovingReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.NonMovingReportPage })));
const GiveawayTradeReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.GiveawayTradeReportPage })));
const PromotionPerformanceReportPage = lazy(() => import('@/features/premiums/reports/PremiumReports').then(m => ({ default: m.PromotionPerformanceReportPage })));
const PremiumReportsOverview = lazy(() => import('@/features/premiums/reports/PremiumReportsOverview'));

const RBACWorkspace = lazy(() => import('@/features/rbac/page'));

const StandardPriceChange = lazy(() => import('@/features/parameters/setup-product/product-standard-price/pages/StandardPriceChange'));
const GiftStockPage = lazy(() => import('@/features/parameters/setup-gift/gift-stock/pages/GiftStockPage'));
const ProductMasterList = lazy(() => import('@/features/parameters/setup-gift/product-master-list/pages/ProductMasterList'));
const SegmentPage = lazy(() => import('@/features/parameters/setup-product/setup-segment/pages/SegmentPage'));
const CommissionPage = lazy(() => import('@/features/parameters/setup-sell/setup-commission').then(m => ({ default: m.CommissionPage })));
const DownPaymentPage = lazy(() => import('@/features/parameters/setup-sell/setup-down-payment').then(m => ({ default: m.DownPaymentPage })));
const UnitPage = lazy(() => import('@/features/parameters/setup-system/setup-unit/pages/UnitPage'));
const VatPage = lazy(() => import('@/features/parameters/setup-system/setup-vat/pages/VatPage'));
const VehicleSourcePage = lazy(() => import('@/features/parameters/setup-product/product-vehicle-source/pages/vehicleSourcePage'));
const SalesTypePage = lazy(() => import('@/features/parameters/setup-sell/setup-sales-types/pages/SalesTypePage'));
const BranchProductPage = lazy(() => import('@/features/parameters/setup-gift/branch-product-master/pages/BranchProductPage'));
const DamagedPartPage = lazy(() => import('@/features/parameters/setup-system/setup-damaged-part/pages/damagedPartPage'));
const ReturnTypePage = lazy(() => import('@/features/parameters/setup-gift/return-type/pages/ReturnTypePage'));
const ProductGroupPage = lazy(() => import('@/features/parameters/setup-product/product-group'));
const TransferStatusPage = lazy(() => import('@/features/parameters/setup-all-status/transfe-status/pages/TransferStatusPage'));
const DocumentStatusPage = lazy(() => import('@/features/parameters/setup-all-status/document-status/pages/DocumentStatusPage'));
const NewSalesStatusPage = lazy(() => import('@/features/parameters/setup-all-status/new-sales-status').then(m => ({ default: m.NewSalesStatusPage })));
const BackorderPremiumStatusPage = lazy(() => import('@/features/parameters/setup-all-status/backorder-premium-status').then(m => ({ default: m.BackorderPremiumStatusPage })));
const MasterPromotionStatusPage = lazy(() => import('@/features/parameters/setup-all-status/master-promotion-status'));
const FreebieTypePage = lazy(() => import('@/features/parameters/setup-gift/freebie-type'));
const AccessoryTypePage = lazy(() => import('@/features/parameters/setup-gift/accessory-type').then(m => ({ default: m.AccessoryTypePage })));
const FreebieGroupPage = lazy(() => import('@/features/parameters/setup-gift/freebie-group').then(m => ({ default: m.FreebieGroupPage })));
const PartGroup = lazy(() => import('@/features/parameters/setup-gift/part-group').then(m => ({ default: m.PartGroup })));

const AppRoutes = () => {
  return (
    <Suspense fallback={<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Loading...</div>}>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={<Login />}
        />
        <Route path="/report-builder" element={<ReportBuilderPage />} />

        <Route
          path="/system-monitor"
          element={<Navigate to="/system-status/audit-logs" replace />}
        />
        <Route
          path="/system-status"
          element={<Navigate to="/system-status/audit-logs" replace />}
        />
        <Route
          path="/system-status/modules"
          element={<ModuleHealthPage />}
        />

        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          {/* System Monitor & Audit Logs */}
          <Route path="system-monitor" element={<Navigate to="/system-status/audit-logs" replace />} />
          <Route path="system-status" element={<Navigate to="/system-status/audit-logs" replace />} />
          <Route path="system-status/modules" element={<ModuleHealthPage />} />
          <Route path="system-status/audit-logs" element={<AuditLogsPage />} />

          {/* Dashboard */}
          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          {/* CEO / Executive overview */}
          <Route path="ceo" element={<CeoDashboardPage />} />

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
            <Route path="setup-company/insurance-types" element={<InsuranceTypesPage />} />
            <Route path="setup-company/finance-companies" element={<FinanceSetup />} />
            <Route path="setup-company/creditor-profiles" element={<CreditorProfileSetup />} />
            <Route path="setup-company/name-prefixes" element={<NamePrefixSetup />} />
            <Route path="setup-company/company-prefix" element={<CompanyPrefixPage />} />
            <Route path="setup-company/customer-groups" element={<CustomerGroupSetup />} />
            <Route path="setup-company/customer-grades" element={<CustomerGradeSetup />} />
            <Route path="setup-company/setup-company-profile" element={<CompanySetupPage />} />
            <Route path="setup-web" element={<WebSetupListPage />} />
            <Route path="setup-web/theme" element={<WebSetupPage />} />

            <Route path="setup-organization/branch" element={<BranchSetup />} />
            <Route path="setup-organization/warehouse" element={<WarehouseSetup />} />
            <Route path="setup-organization/warehouse-type" element={<WarehouseTypeSetup />} />

            <Route path="setup-sell/customer-profile" element={<CustomerProfilePage />} />
            <Route path="setup-sell/nationality" element={<NationalityPage />} />
            <Route path="setup-scoring/careers" element={<CareersPage />} />
            <Route path="setup-scoring/residential-types" element={<ResidentialTypesPage />} />
            <Route path="setup-sell/residential-types" element={<ResidentialTypesPage />} />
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
            <Route path="setup-finance/interest-rates" element={<InterestRatesPage />} />
            <Route path="setup-finance/penalty-rates" element={<PenaltyRatesPage />} />
            <Route path="setup-finance/cashier/register" element={<CashierRegisterPage />} />
            <Route path="setup-organization/company-license" element={<CompanyLicensePage />} />
            <Route path="setup-product/standard-price-change" element={<StandardPriceChange />} />
            <Route path="setup-document" element={<Navigate to="/parameters/setup-document/prefix-doc-os" replace />} />
            <Route path="setup-document/setup-document" element={<Navigate to="/parameters/setup-document/prefix-doc-os" replace />} />
            <Route path="setup-document/setup-number" element={<Navigate to="/parameters/setup-document/prefix-doc-os" replace />} />
            <Route path="setup-document/prefix-doc-os" element={<PrefixDocOsPage />} />
            <Route path="setup-gift" element={<Navigate to="/parameters/setup-gift/gift-stock" replace />} />
            <Route path="setup-gift/gift-stock" element={<GiftStockPage />} />
            <Route path="setup-gift/return-type" element={<ReturnTypePage />} />
            <Route path="setup-gift/freebie-group" element={<FreebieGroupPage />} />
            <Route path="setup-gift/freebie-type" element={<FreebieTypePage />} />
            <Route path="setup-gift/accessory-type" element={<AccessoryTypePage />} />
            <Route path="setup-gift/part-group" element={<PartGroup />} />
            <Route path="setup-product/segment" element={<SegmentPage />} />
            <Route path="setup-sell/setup-commission" element={<CommissionPage />} />
            <Route path="setup-sell/setup-down-payment" element={<DownPaymentPage />} />
            <Route path="setup-system/setup-unit" element={<UnitPage />} />
            <Route path="setup-system/setup-vat" element={<VatPage />} />
            <Route path="setup-product/vehicle-source" element={<VehicleSourcePage />} />
            <Route path="setup-sell/setup-sales-types" element={<SalesTypePage />} />
            <Route path="setup-gift/product-master-list" element={<ProductMasterList />} />
            <Route path="setup-gift/branch-product-master" element={<BranchProductPage />} />
            <Route path="setup-system/setup-damaged-part" element={<DamagedPartPage />} />
            <Route path="setup-product/product-group" element={<ProductGroupPage />} />
            <Route path="setup-all-status/transfer-status" element={<TransferStatusPage />} />
            <Route path="setup-all-status/document-status" element={<DocumentStatusPage />} />
            <Route path="setup-all-status/new-sales-status" element={<NewSalesStatusPage />} />
            <Route path="setup-all-status/backorder-premium-status" element={<BackorderPremiumStatusPage />} />
            <Route path="setup-all-status/master-promotion-status" element={<MasterPromotionStatusPage />} />
            <Route path="setup-product/pages/ProductSetupWizard" element={<ProductSetupWizard />} />
          </Route>

          <Route path="menu-management" element={<MenuManagement />} />
          <Route path="setup-product" element={<ParametersPage />} />

          {/* Stock Management */}
          <Route
            path="stock"
            element={
              <ProtectedModuleRoute>
                <StockLayout />
              </ProtectedModuleRoute>
            }
          >
            <Route index element={<Navigate to="/stock/dashboard" replace />} />
            <Route path="dashboard" element={<StockDashboardPage />} />
            <Route path="receive" element={<StockReceivePage />} />
            <Route path="receive/history" element={<ReceiveHistoryPage />} />
            <Route path="receive/tax-invoice" element={<RetroactiveTaxInvoicePage />} />
            <Route path="cost" element={<StockCostPage />} />
            <Route path="cost/history" element={<CostHistoryPage />} />
            <Route path="repair" element={<StockRepairPage />} />
            <Route path="repair/history" element={<RepairHistoryPage />} />
            <Route path="transfer" element={<StockTransferPage />} />
            <Route path="transfer/warehouse" element={<TransferWarehousePage />} />
            <Route path="transfer/receiving" element={<TransferReceivingPage />} />
            <Route path="transfer/history" element={<TransferHistoryPage />} />
            <Route path="transfer/import" element={<TransferImportPage />} />
            <Route path="transfer/approval" element={<TransferApprovalPage />} />
            <Route path="transfer/inquiry" element={<TransferInquiryPage />} />
            <Route path="vehicle-edit/detail" element={<VehicleEditDetailPage />} />
            <Route path="vehicle-edit/chassis" element={<VehicleEditChassisPage />} />
            <Route path="vehicle-shift" element={<VehicleShiftPage />} />
            <Route path="recall" element={<RecallHQPage />} />
            <Route path="recall/history" element={<RecallHQPage />} />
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
            <Route path="quotation/dashboard" element={<QuotationDashboardPage />} />
            <Route path="quotation" element={<QuotationPage />} />
            <Route path="purchase-request" element={<PurchaseRequestPage />} />
            <Route path="dashboard" element={<SalesDashboardPage />} />
            <Route path="valuation-request" element={<PriceEvaluationRequestPage />} />
            <Route path="valuation-request/history" element={<ValuationRequestHistoryPage />} />
            <Route path="valuation-record" element={<PriceEvaluationRecordPage />} />
            <Route path="booking/dashboard" element={<BookingDashboardPage />} />
            <Route path="booking" element={<SalesBookingPage />} />
            <Route path="booking/history" element={<BookingHistoryPage />} />
            <Route path="booking-approval" element={<BookingApprovalPage />} />
            <Route path="booking-refund" element={<Navigate to="/sales/booking-refund/record" replace />} />
            <Route path="booking-refund/record" element={<SalesBookingRefundPage />} />
            <Route path="booking-refund-approval" element={<BookingRefundApprovalPage />} />
            <Route path="deposit-receipt" element={<DepositReceiptPage />} />
            <Route path="order/dashboard" element={<OrderDashboardPage />} />
            <Route path="order" element={<SalesOrderPage />} />
            <Route path="finance" element={<SalesFinancePage />} />

            <Route path="installment/credit-request" element={<SalesInstallmentCreditRequestPage />} />
            <Route path="installment/hire-purchase-request" element={<SalesHirePurchaseRequestPage />} />
            <Route path="installment/cash-request" element={<CashSalesForm />} />
            <Route path="installment/finance-request" element={<FinanceSalesForm />} />
            <Route path="installment/credit-inquiry" element={<SalesInstallmentCreditInquiryPage />} />
            <Route path="installment/credit-approval" element={<SalesInstallmentCreditApprovalPage />} />
            <Route path="installment/contract" element={<SalesInstallmentContractPage />} />
            <Route path="edit-installment" element={<SalesEditInstallmentPage />} />
            <Route path="mrr" element={<MonthlyIncomeRecordPage />} />
            <Route path="mrr/dashboard" element={<MonthlyIncomeDashboard />} />
            <Route path="agents" element={<SalesAgentPage />} />
            <Route path="customers/new" element={<CustomerPage />} />
            <Route path="calculate" element={<SalesCalculatePage />} />
            <Route path="history" element={<SalesHistoryPage />} />
            <Route path="transaction" element={<SalesTransactionPage />} />
            <Route path="transaction/:id" element={<SalesTransactionDetailPage />} />
            <Route path="sales-inquiry/customer-history" element={<CustomerHistoryPage />} />
            <Route path="sales-inquiry/guarantor-history" element={<GuarantorHistoryPage />} />
            <Route path="sales-inquiry/customer-group" element={<CustomerGroupPage />} />
            <Route path="sales-inquiry/canceled-contract" element={<CanceledContractPage />} />
            <Route path="sales-inquiry/moved-system-data" element={<MovedSystemDataPage />} />
            <Route path="sales-transfer/moved-system-data/dashboard" element={<MoveDataDashboard />} />
            <Route path="sales-transfer/moved-system-data" element={<MoveDataRecordPage />} />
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
            <Route path="tools/wholesale-cost-adjustment" element={<WholesaleCostAdjustmentPage />} />
            <Route path="tools/efrate" element={<EfratePage />} />

            {/* Checker Site Visit – Supervisor */}
            <Route path="checker-site-visit/pending-review" element={<PendingReviewPage />} />
            <Route path="checker-site-visit/risk-assessment" element={<RiskAssignmentPage />} />

            {/* Checker Site Visit – Field Staff */}
            <Route path="checker-site-visit/my-tasks" element={<MySiteVisitTasksPage />} />
            <Route path="checker-site-visit/submit" element={<SiteVisitSubmitPage />} />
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
            <Route path="account-receivable-setup" element={<AccountReceivableSetupPage />} />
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
          <Route path="return" element={<PremiumsReturnPage />} />
          <Route path="return-exchange" element={<ReturnExchangePage />} />
          <Route path="credit-note" element={<CreditNotePage />} />
          <Route path="return-approve" element={<PremiumsReturnApprovePage />} />
          <Route path="return-vendor" element={<PremiumsReturnVendorPage />} />
          <Route path="tax-invoice-stock-cut" element={<PremiumsTaxInvoiceStockCutPage />} />
          <Route path="adjustment" element={<PremiumsAdjustmentPage />} />
          <Route path="withdrawal" element={<PremiumsWithdrawalPage />} />
          <Route path="equipment-gift" element={<EquipmentGiftWithdrawalPage />} />
          <Route path="backlog" element={<PremiumsBacklogPage />} />
          <Route path="picking-slip" element={<PickingSlipPage />} />
          <Route path="service-return" element={<ServiceReturnPage />} />
          <Route path="product-management" element={<ProductManagementPage />} />
          <Route path="depreciation" element={<InventoryDepreciationPage />} />
          <Route path="price-update" element={<PremiumsPriceUpdatePage />} />
          <Route path="promotions" element={<SalesPromotionPage />} />
          <Route path="quotation" element={<PremiumsQuotationPage />} />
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
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
