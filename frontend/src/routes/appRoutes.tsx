import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { AuthProvider, ProtectedRoute, ProtectedMenuRoute, AdminRoute } from '@/features/auth';
import Login from '@/features/auth/components/Login';
import { ParametersPage } from '@/features/parameters/setup-product/product-type';
// import { PermissionManagement } from '@/features/permissions';
import { MenuManagement } from '@/features/menu';
// import { Administration } from '@/features/administration';
// import { AccountManagement } from '@/features/accounts';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import { SystemStatusPage } from '@/features/system-monitor';
import { RBACWorkspace } from '@/features/permissions/pages/RBACWorkspacePage';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={<Login />}
        />

        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route
            path="dashboard"
            element={
              <ProtectedMenuRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Dashboard - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="motorcycles"
            element={
              <ProtectedMenuRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Motorcycles - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="setup-product"
            element={
              <ProtectedMenuRoute>
                <ParametersPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="sales"
            element={
              <ProtectedMenuRoute>
                <ProductSalesPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="sales/promotions"
            element={
              <ProtectedMenuRoute>
                <SalesPromotionPage />
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="products"
            element={
              <ProtectedMenuRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          <Route
            path="stock"
            element={
              <ProtectedMenuRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Stock Management - Coming Soon</h1></div>
              </ProtectedMenuRoute>
            }
          />

          {/* Menu Management */}
          <Route
            path="menu-management"
            element={<MenuManagement />}
          />

          {/* Administration */}
          {/* <Route
            path="administration"
            element={<Administration />}
          /> */}

          {/* Account Management */}
          {/* <Route
            path="accounts"
            element={<AccountManagement />}
          /> */}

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

        {/* RBAC */}
        <Route path="permissions" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="set-template" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="menu-management" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="rbac/menus" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="accounts" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="route-policies" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="system-operations" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="rbac" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />
        <Route path="rbac/api-tools" element={<ProtectedMenuRoute><RBACWorkspace /></ProtectedMenuRoute>} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;
