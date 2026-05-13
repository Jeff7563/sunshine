// System Logger Utility
export type Severity = 'info' | 'warning' | 'error' | 'critical';

export interface SystemLog {
  id: string;
  timestamp: string;
  path: string;
  message: string;
  status: number | string;
  severity: Severity;
  details?: any;
}

const STORAGE_KEY = 'SYSTEM_ERROR_LOGS';

export const logger = {
  log: (error: any, severity: Severity = 'error') => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newLog: SystemLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      message: error.message || 'Unknown Error',
      status: error.status || error.response?.status || 'Error',
      severity: severity,
      details: {
        data: error.response?.data,
        stack: error.stack,
        url: error.config?.url
      }
    };
    
    // เก็บแค่ 100 รายการล่าสุด
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs].slice(0, 100)));
    
    // Dispatch custom event for real-time update in dashboard
    window.dispatchEvent(new CustomEvent('system-log-updated', { detail: newLog }));
  },

  logGeneralError: (message: string, details: any = {}, severity: Severity = 'critical') => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newLog: SystemLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      message: message,
      status: 'UI_ERROR',
      severity: severity,
      details: details
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs].slice(0, 100)));
    window.dispatchEvent(new CustomEvent('system-log-updated', { detail: newLog }));
  },

  getLogs: (): SystemLog[] => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  },

  clear: () => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent('system-log-updated'));
  }
};
