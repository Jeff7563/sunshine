import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { SystemLog } from '../../../utils/logger';

interface Alert {
  id: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  timestamp: string;
}

interface AlertContextType {
  alerts: Alert[];
  removeAlert: (id: string) => void;
  hasCriticalError: boolean;
  clearCriticalState: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [hasCriticalError, setHasCriticalError] = useState(false);

  const addAlert = useCallback((log: SystemLog) => {
    // Only show alerts for warning, error, or critical
    if (log.severity === 'info') return;

    const newAlert: Alert = {
      id: log.id,
      message: log.message,
      severity: log.severity,
      timestamp: log.timestamp
    };

    setAlerts(prev => [newAlert, ...prev].slice(0, 5)); // Keep last 5 alerts

    // Auto-remove after 8 seconds
    setTimeout(() => {
      removeAlert(log.id);
    }, 8000);
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== id));
  }, []);

  const clearCriticalState = useCallback(() => {
    setHasCriticalError(false);
  }, []);

  useEffect(() => {
    const handleNewLog = (e: any) => {
      const log = e.detail as SystemLog;
      if (log.severity === 'critical' || log.status === 500) {
        setHasCriticalError(true);
      }
      addAlert(log);
    };

    globalThis.addEventListener('system-log-updated', handleNewLog);
    return () => globalThis.removeEventListener('system-log-updated', handleNewLog);
  }, [addAlert]);

  const value = useMemo(() => ({ alerts, removeAlert, hasCriticalError, clearCriticalState }), [alerts, removeAlert, hasCriticalError, clearCriticalState]);

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const context = useContext(AlertContext);
  if (context === undefined) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
};
