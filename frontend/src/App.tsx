// Main Application Entry Point
// Main App Componenttt

import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useEffect } from 'react';
import { AuthProvider } from './features/auth';
import { AlertProvider } from './features/system-monitor/components/AlertProvider';
import AppRoutes from './routes/appRoutes';
import { applyTheme } from './utils';

function App() {
  useEffect(() => {
    const savedColor = localStorage.getItem('primaryColor');
    applyTheme(savedColor);
  }, []);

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
