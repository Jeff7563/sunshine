// Main Application Entry Point
// Main App Component

import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './features/auth';
import { AlertProvider } from './features/system-monitor/components/AlertProvider';
import AppRoutes from './routes/appRoutes';

function App() {
  return (
    <AlertProvider>
        <AuthProvider>
          <Router>
            <AppRoutes />
            <Toaster richColors position="top-right" />
          </Router>
        </AuthProvider>
    </AlertProvider>
  );
}

export default App;
// edit from antigravity