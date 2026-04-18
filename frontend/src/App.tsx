// Main App Component
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './features/auth';
import { MainLayout, AuthLayout } from './layouts';
import Login from './features/auth/components/Login';
import { Dashboard } from './features/dashboard';
import { MotorcycleList } from './features/motorcycles';
import { GiftPartsStockPage } from './features/premiums';
import { PermissionManagement } from './features/permissions';
import { ParametersPage } from './features/setup-product/product-type';
import { MenuManagement } from './features/menu';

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

          <Route
            path="/"
            element={<MainLayout />}
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="motorcycles" element={<MotorcycleList />} />
            <Route path="permissions" element={<PermissionManagement />} />
            <Route path="menu-management" element={<MenuManagement />} />
            <Route path="setup-product" element={<ParametersPage />} />

            {/* Placeholder routes for other features */}
            <Route path="stock" element={<div className="p-6"><h1 className="text-2xl font-bold">Stock Management - Coming Soon</h1></div>} />
            <Route path="sales" element={<div className="p-6"><h1 className="text-2xl font-bold">Sales Management - Coming Soon</h1></div>} />
            <Route path="premiums" element={<GiftPartsStockPage />} />
            <Route path="products" element={<div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>} />
          </Route>

          {/* 404 Route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;