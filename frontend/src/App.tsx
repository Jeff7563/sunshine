// Main App Component
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './features/auth';
import { MainLayout, AuthLayout } from './layouts';
import Login from './features/auth/components/Login';
import { Dashboard } from './features/dashboard';
import { MotorcycleList } from './features/motorcycles';
import { StockManagement } from './features/stock';
import { ParametersPage } from './features/setup-product';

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

          {/* Protected Routes with MainLayout */}
          {/* <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          > */}
          <Route
            path="/"
            element={<MainLayout />}
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="motorcycles" element={<MotorcycleList />} />

            {/* Placeholder routes for other features */}
            <Route path="stock" element={<StockManagement />} />
            <Route path="parameters" element={<Navigate to="/parameters/product-type" replace />} />
            <Route path="parameters/product-type" element={<ParametersPage />} />
            <Route path="parameters/brand" element={<ParametersPage />} />
            <Route path="parameters/model" element={<ParametersPage />} />
            <Route path="parameters/style" element={<ParametersPage />} />
            <Route path="parameters/color" element={<ParametersPage />} />
            <Route path="parameters/size" element={<ParametersPage />} />
            <Route path="parameters/price" element={<ParametersPage />} />
            <Route path="sales" element={<div className="p-6"><h1 className="text-2xl font-bold">Sales Management - Coming Soon</h1></div>} />
            <Route path="premiums" element={<div className="p-6"><h1 className="text-2xl font-bold">Premium Management - Coming Soon</h1></div>} />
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