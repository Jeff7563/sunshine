// Main App Component
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, ProtectedRoute } from './features/auth';
import { MainLayout, AuthLayout } from './layouts';
import Login from './features/auth/components/Login';
import { Dashboard } from './features/dashboard';
import { MotorcycleList } from './features/motorcycles';
import { StockManagement } from './features/stock';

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