import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/layouts';
import { AuthProvider, ProtectedRoute, ProtectedModuleRoute } from '@/features/auth';
import AdminRoute from '@/features/auth/components/AdminRoute';
import Login from '@/features/auth/components/Login';
import { ParametersPage } from '@/features/parameters';
// import { PermissionManagement } from '@/features/permissions';
import { MenuManagement } from '@/features/menu';
// import { Administration } from '@/features/administration';
// import { AccountManagement } from '@/features/accounts';
import ProductSalesPage from '@/features/premiums/sales/ProductSalesPage';
import SalesPromotionPage from '@/features/premiums/sales/SalesPromotionPage';
import { SystemStatusPage } from '@/features/system-monitor';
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

      <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />

          <Route
            path="dashboard"
            element={
              <ProtectedModuleRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Dashboard - Coming Soon</h1></div>
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="motorcycles"
            element={
              <ProtectedModuleRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Motorcycles - Coming Soon</h1></div>
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="setup-product"
            element={
              <ProtectedModuleRoute>
                <ParametersPage />
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="sales"
            element={
              <ProtectedModuleRoute>
                <ProductSalesPage />
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="sales/promotions"
            element={
              <ProtectedModuleRoute>
                <SalesPromotionPage />
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="products"
            element={
              <ProtectedModuleRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>
              </ProtectedModuleRoute>
            }
          />

          <Route
            path="stock"
            element={
              <ProtectedModuleRoute>
                <div className="p-6"><h1 className="text-2xl font-bold">Stock Management - Coming Soon</h1></div>
              </ProtectedModuleRoute>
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
        <Route path="permissions" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="set-template" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="menu-management" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac/menus" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="accounts" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="route-policies" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="system-operations" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />
        <Route path="rbac/api-tools" element={<ProtectedModuleRoute><RBACWorkspace /></ProtectedModuleRoute>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />

    </Routes>
  </AuthProvider>
);
};

export default AppRoutes;
