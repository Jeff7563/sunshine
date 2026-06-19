// Main Application Entry Point
// Main App Componenttt

import { BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useEffect } from 'react';
import { AuthProvider } from './features/auth';
import { AlertProvider } from './features/system-monitor/components/AlertProvider';
import ErrorBoundary from './components/ErrorBoundary';
import AppRoutes from './routes/appRoutes';
import { applyTheme, applyFonts, applyFavicon, applyBrowserTitle, applyTextColor } from './utils';

function App() {
  useEffect(() => {
    /*
     * =========================================================================
     * NOTE การรันบน Production:
     * ส่วนนี้ดึงค่า Theme/Brand Identity จาก localStorage ที่ถูกตั้งค่าไว้เมื่อ Login สำเร็จ
     * หรือเมื่อ Admin ทำการบันทึกหน้าตั้งค่า เพื่อให้สไตล์คงอยู่แม้จะกดรีเฟรชหน้าเว็บ (Persistence)
     * วิธีการนี้สามารถใช้งานบน Production ได้ตามปกติ
     * =========================================================================
     */
    const savedColor = localStorage.getItem('primaryColor');
    const savedHoverColor = localStorage.getItem('hoverColor');
    const savedTextColor = localStorage.getItem('primaryTextColor');
    const savedFontFamily = localStorage.getItem('fontFamily');
    const savedFontSize = localStorage.getItem('fontSize');
    const savedFontWeight = localStorage.getItem('fontWeight');
    const savedFavicon = localStorage.getItem('faviconUrl');
    const savedTitle = localStorage.getItem('browserTitle');

    applyTheme(savedColor, savedHoverColor);
    applyTextColor(savedTextColor);
    applyFonts({
      family: savedFontFamily || undefined,
      size: savedFontSize || undefined,
      weight: savedFontWeight || undefined,
    });
    applyFavicon(savedFavicon);
    applyBrowserTitle(savedTitle);
  }, []);

  return (
    <AlertProvider>
      <AuthProvider>
        <ErrorBoundary>
          <Router>
            <AppRoutes />
            <Toaster richColors position="top-right" />
          </Router>
        </ErrorBoundary>
      </AuthProvider>
    </AlertProvider>
  );
}

export default App;