import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { AuthProvider, ProtectedMenuRoute, AdminRoute } from '@/features/auth';
import Login from '@/features/auth/components/Login';
import { ParametersPage } from '@/features/parameters';
import { RBACWorkspace } from '@/features/permissions/pages/RBACWorkspacePage';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import { SystemStatusPage } from '@/features/system-monitor';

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
            path="dashboard"
            element={
              <ProtectedMenuRoute requiredPath="/dashboard">
                <div className="p-6"><h1 className="text-2xl font-bold">Dashboard - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="motorcycles"
            element={
              <ProtectedMenuRoute requiredPath="/motorcycles">
                <div className="p-6"><h1 className="text-2xl font-bold">Motorcycles - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="setup-product"
            element={
              <ProtectedMenuRoute requiredPath="/setup-product">
                <ParametersPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="sales"
            element={
              <ProtectedMenuRoute requiredPath="/sales">
                <ProductSalesPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="sales/promotions"
            element={
              <ProtectedMenuRoute requiredPath="/sales">
                <SalesPromotionPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="products"
            element={
              <ProtectedMenuRoute requiredPath="/products">
                <div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="stock"
            element={
              <ProtectedMenuRoute requiredPath="/stock">
                <div className="p-6"><h1 className="text-2xl font-bold">Stock Management - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="permissions"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Menu Management */}
          <Route
            path="menu-management"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Administration */}
          <Route
            path="administration"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Account Management */}
          <Route
            path="accounts"
            element={
              <ProtectedMenuRoute requiredPath="/permissions">
                <RBACWorkspace />
              </ProtectedMenuRoute>
            }
          />

          {/* Unified RBAC Workspace routes */}
          <Route
            path="rbac"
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
