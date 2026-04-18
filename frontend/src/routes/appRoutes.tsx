import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts';
import { AuthProvider } from '../features/auth';
import Login from '../features/auth/components/Login';
import { AuthLayout } from '../layouts';
import SetupProductPage from '@/features/parameters/setup-product/product-type/pages/SetupProductPage';

const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            <AuthLayout>
              <Login />
            </AuthLayout>
          }
        />

        {/* Main App Routes with Layout */}
        <Route
          path="/"
          element={<MainLayout />}
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<div className="p-6"><h1 className="text-2xl font-bold">Dashboard - Coming Soon</h1></div>} />
          <Route path="motorcycles" element={<div className="p-6"><h1 className="text-2xl font-bold">Motorcycles - Coming Soon</h1></div>} />
          <Route path="setup-product" element={<SetupProductPage />} />
          <Route path="sales" element={<div className="p-6"><h1 className="text-2xl font-bold">Sales Management - Coming Soon</h1></div>} />
          <Route path="products" element={<div className="p-6"><h1 className="text-2xl font-bold">Product Management - Coming Soon</h1></div>} />
          <Route path="stock" element={<div className="p-6"><h1 className="text-2xl font-bold">Stock Management - Coming Soon</h1></div>} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AppRoutes;
