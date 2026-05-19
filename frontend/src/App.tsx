// Main Application Entry Point
// Main App Component

import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './features/auth';
import { AlertProvider } from './features/system-monitor/components/AlertProvider';
import ErrorBoundary from './components/ErrorBoundary';
import AppRoutes from './routes/appRoutes';

function App() {
  return (
    <AlertProvider>
      <ErrorBoundary>
        <AuthProvider>
          <Router>
            <AppRoutes />
            <Toaster richColors position="top-right" />
          </Router>
        </AuthProvider>
      </ErrorBoundary>
    </AlertProvider>
  );
}

export default App;
// edit from antigravity