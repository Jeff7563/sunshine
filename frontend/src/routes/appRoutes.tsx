import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { AuthProvider, ProtectedMenuRoute, AdminRoute } from '@/features/auth';
import Login from '@/features/auth/components/Login';
import {
  ParametersPage,
  ParametersDynamicRouteFallback,
  CompanySetupPage,
  InsuranceSetup,
  FinanceSetup,
  CreditorProfileSetup,
  NamePrefixSetup,
  VendorPage,
  CustomerGroupSetup,
  CustomerGradeSetup,
  ProductSetup,
  BranchSetup,
  WarehouseSetup,
  EmployeePage,
  DepartmentPage,
  PaymentTypeSetup,
  PaymentItemSetup,
  BankPage,
  PassBookPage,
  ReturnedCheckReasonPage,
  CashierRegisterPage,
  ProvincesPage,
  DistrictPage,
  SubDistrictPage,
  CareersPage,
  IncomeRangesPage,
  AgeRangesPage,
  MaritalStatusPage,
  CollateralsPage,
  ActivitiesPage,
  ResidentialTypesPage,
  CustomerProfilePage,
  NationalityPage,
  OtherWorkPage,
  ExpenseEntryPage,
  DocumentAttachmentPage,
  ContractStatuses,
  CollectionZones,
  CampaignsPage,
  IdentificationCardsPage,
  DepositTypesPage,
} from '@/features/parameters';
import { RBACWorkspace } from '@/features/permissions/pages/RBACWorkspacePage';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import { SystemStatusPage } from '@/features/system-monitor';
import PremiumsLayout from '@/features/premiums/PremiumsLayout';
import { StockLayout } from '@/features/stock';
import { SalesLayout } from '@/features/sales';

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
        <Route
          path="/"
          element={<MainLayout />}
        >
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route
            path="dashboard/*"
            element={
              <ProtectedMenuRoute requiredPath="/dashboard">
                <div className="p-6"><h1 className="text-2xl font-bold">Dashboard - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="motorcycles/*"
            element={
              <ProtectedMenuRoute requiredPath="/motorcycles">
                <div className="p-6"><h1 className="text-2xl font-bold">Motorcycles - Coming Soon</h1></div>
              </ProtectedMenuRoute>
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
            <Route path="*" element={<div className="p-6 text-center mt-10"><h2 className="text-xl font-bold text-gray-400">หน้านี้กำลังอยู่ระหว่างการพัฒนา (Coming Soon)</h2></div>} />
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
            <Route path="setup-company/vendor-companies" element={<VendorPage />} />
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
            <Route path="*" element={<div className="p-6 text-center mt-10"><h2 className="text-xl font-bold text-gray-400">ระบบงานขาย (Sales) - Coming Soon</h2></div>} />
          </Route>

          <Route
            path="products/*"
            element={
              <ProtectedMenuRoute requiredPath="/products">
                <div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="stock/*"
            element={
              <ProtectedMenuRoute requiredPath="/stock">
                <StockLayout />
              </ProtectedMenuRoute>
            }
          >
            <Route path="*" element={<div className="p-6 text-center mt-10"><h2 className="text-xl font-bold text-gray-400">ระบบงานคลังสินค้า (Stock) - Coming Soon</h2></div>} />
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

        {/* Catch all */}
        <Route path="*" element={
          <div className="p-6">
            <h1 className="text-2xl font-bold text-red-500">404 - Page Not Found</h1>
            <p>Path: {window.location.pathname}</p>
          </div>
        } />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;
