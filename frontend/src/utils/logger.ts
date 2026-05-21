// System Logger Utility
export type Severity = 'info' | 'warning' | 'error' | 'critical';

export interface SystemLog {
  id: string;
  timestamp: string;
  path: string;
  message: string;
  status: number | string;
  severity: Severity;
  latency?: number; // Time in milliseconds
  details?: any;
}

const STORAGE_KEY = 'SYSTEM_ERROR_LOGS';

export const logger = {
  log: (error: any, severity: Severity = 'error', latency?: number) => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newLog: SystemLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      message: error.message || 'Unknown Error',
      status: error.status || error.response?.status || 'Error',
      severity: severity,
      latency: latency,
      details: {
        data: error.response?.data,
        requestData: error.config?.data,
        stack: error.stack,
        url: error.config?.url
      }
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs].slice(0, 1000)));
    window.dispatchEvent(new CustomEvent('system-log-updated', { detail: newLog }));
  },

  error: (message: string, options: { path?: string, status?: number | string, severity?: Severity, latency?: number, details?: any } = {}) => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newLog: SystemLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      path: options.path || window.location.pathname,
      message: message,
      status: options.status || 'ERROR',
      severity: options.severity || 'error',
      latency: options.latency,
      details: options.details || {}
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs].slice(0, 1000)));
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
