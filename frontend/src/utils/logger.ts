// System Logger Utility
export interface SystemLog {
  id: number;
  timestamp: string;
  path: string;
  message: string;
  status: number | string;
  details?: any;
}

const STORAGE_KEY = 'SYSTEM_ERROR_LOGS';

export const logger = {
  log: (error: any) => {
    const logs = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newLog: SystemLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      message: error.message || 'Unknown Error',
      status: error.status || error.response?.status || 'Error',
      details: error.response?.data || error.stack || 'No details'
    };
    
    // เก็บแค่ 100 รายการล่าสุด
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newLog, ...logs].slice(0, 100)));
    
    // Dispatch custom event for real-time update in dashboard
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
  }
};
