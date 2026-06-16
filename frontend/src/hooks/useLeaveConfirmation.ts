import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';

interface UseLeaveConfirmationOptions {
  /** Should we intercept the navigation? (e.g. true if form is dirty or active) */
  shouldConfirm: boolean;
  /** Function to run when the user actually confirms to leave */
  onConfirmLeave?: () => void;
  /** Custom message for the SweetAlert (optional) */
  message?: string;
  /** The fallback URL to navigate to if using handleGoBack */
  backUrl?: string | number | null;
}

export function useLeaveConfirmation({
  shouldConfirm,
  onConfirmLeave,
  message = 'คุณต้องการออกจากหน้านี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะไม่ถูกบันทึก',
  backUrl = -1
}: UseLeaveConfirmationOptions) {
  const navigate = useNavigate();

  // 1. Intercept Browser Tab Close / Refresh (F5)
  // This uses the native browser dialog. Cannot use SweetAlert here.
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (shouldConfirm) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [shouldConfirm]);

  // 2. Intercept Browser Back Button (popstate)
  useEffect(() => {
    let ignorePopState = false;
    const handlePopState = (e: PopStateEvent) => {
      if (ignorePopState) return;
      if (shouldConfirm) {
        // Restore the URL to stay on current page
        window.history.pushState(null, '', window.location.href);
        
        Alert.confirm('ข้อมูลยังไม่ถูกบันทึก', message).then((result) => {
          if (result.isConfirmed) {
            ignorePopState = true;
            if (onConfirmLeave) onConfirmLeave();
            // We pushed state twice (once on mount/update, once just now), so go back -2
            window.history.go(-2);
          }
        });
      }
    };
    
    if (shouldConfirm) {
      window.history.pushState(null, '', window.location.href);
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [shouldConfirm, message, onConfirmLeave]);

  // 3. Helper for internal Back buttons (e.g. StickyFormHeader)
  const handleGoBack = () => {
    if (shouldConfirm) {
      Alert.confirm('ข้อมูลยังไม่ถูกบันทึก', message).then((result) => {
        if (result.isConfirmed) {
          if (onConfirmLeave) onConfirmLeave();
          if (backUrl !== null) {
            if (typeof backUrl === 'number') navigate(backUrl as any);
            else navigate(backUrl);
          }
        }
      });
    } else {
      if (onConfirmLeave) onConfirmLeave();
      if (backUrl !== null) {
        if (typeof backUrl === 'number') navigate(backUrl as any);
        else navigate(backUrl);
      }
    }
  };

  return { handleGoBack };
}
