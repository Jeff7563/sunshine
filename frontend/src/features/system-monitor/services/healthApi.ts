import api from '@/regionAPI/http';
export interface HealthStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'degraded';
  message: string;
  lastCheck: string;
  latency?: number;
  details?: {
    label: string;
    value: string;
  }[];
}

export const healthAPI = {
  checkBackend: async (): Promise<HealthStatus> => {
    const start = Date.now();
    try {
      // à¸žà¸¢à¸²à¸¢à¸²à¸¡à¹€à¸£à¸µà¸¢à¸ endpoint à¸žà¸·à¹‰à¸™à¸à¸²à¸™à¹€à¸žà¸·à¹ˆà¸­à¹€à¸Šà¹‡à¸„à¸§à¹ˆà¸² backend à¸¢à¸±à¸‡à¸­à¸¢à¸¹à¹ˆà¹„à¸«à¸¡
      // à¹ƒà¸™à¸—à¸µà¹ˆà¸™à¸µà¹‰à¸ªà¸¡à¸¡à¸•à¸´à¸§à¹ˆà¸²à¹€à¸›à¹‡à¸™ /auth/me à¸«à¸£à¸·à¸­à¸–à¹‰à¸²à¸¡à¸µ /health à¸à¹‡à¸ˆà¸°à¸”à¸µà¸¡à¸²à¸
      await api.get('/auth/me');
      return {
        id: 'backend',
        name: 'API à¸«à¸¥à¸±à¸ (Backend)',
        status: 'online',
        message: 'à¹€à¸Šà¸·à¹ˆà¸­à¸¡à¸•à¹ˆà¸­à¸ªà¸³à¹€à¸£à¹‡à¸ˆ',
        lastCheck: new Date().toISOString(),
        latency: Date.now() - start,
      };
    } catch (error: any) {
      return {
        id: 'backend',
        name: 'API à¸«à¸¥à¸±à¸ (Backend)',
        status: 'offline',
        message: error.message || 'à¸à¸²à¸£à¹€à¸Šà¸·à¹ˆà¸­à¸¡à¸•à¹ˆà¸­à¸¥à¹‰à¸¡à¹€à¸«à¸¥à¸§',
        lastCheck: new Date().toISOString(),
        latency: Date.now() - start,
      };
    }
  },

  checkExternalServices: async (): Promise<HealthStatus[]> => {
    // à¸ˆà¸³à¸¥à¸­à¸‡à¸à¸²à¸£à¹€à¸Šà¹‡à¸„ Third-party services à¸­à¸·à¹ˆà¸™à¹†
    return [
      {
        id: 'db',
        name: 'à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥ (Database)',
        status: 'online',
        message: 'à¸—à¸³à¸‡à¸²à¸™à¸›à¸à¸•à¸´',
        lastCheck: new Date().toISOString(),
        latency: 12,
        details: [
          { label: 'Database', value: 'SQL Server 2022' },
          { label: 'Connections', value: '45 Active' }
        ]
      },
      {
        id: 'redis',
        name: 'à¸£à¸°à¸šà¸šà¹à¸„à¸Š (Redis)',
        status: 'online',
        message: 'à¹€à¸Šà¸·à¹ˆà¸­à¸¡à¸•à¹ˆà¸­à¹à¸¥à¹‰à¸§',
        lastCheck: new Date().toISOString(),
        latency: 2,
        details: [
          { label: 'Memory', value: '1.2 GB / 4.0 GB' },
          { label: 'Clients', value: '12 Connected' }
        ]
      },
      {
        id: 'storage',
        name: 'à¸£à¸°à¸šà¸šà¹€à¸à¹‡à¸šà¹„à¸Ÿà¸¥à¹Œ (Storage)',
        status: 'online',
        message: 'à¸žà¸£à¹‰à¸­à¸¡à¹ƒà¸Šà¹‰à¸‡à¸²à¸™',
        lastCheck: new Date().toISOString(),
        details: [
          { label: 'Provider', value: 'AWS S3 (Singapore)' },
          { label: 'Used Space', value: '450 GB / 1 TB' }
        ]
      }
    ];
  },

  // à¸šà¸±à¸™à¸—à¸¶à¸ Log à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸” (à¸ˆà¸³à¸¥à¸­à¸‡à¸à¸²à¸£à¸ªà¹ˆà¸‡à¹„à¸› Backend)
  logError: async (error: any) => {
    const logs = JSON.parse(localStorage.getItem('SYSTEM_ERROR_LOGS') || '[]');
    const newLog = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      path: window.location.pathname,
      message: error.message || 'Unknown Error',
      status: error.status || 'Client Error',
      details: error.response?.data || error.stack
    };
    localStorage.setItem('SYSTEM_ERROR_LOGS', JSON.stringify([newLog, ...logs].slice(0, 50)));
  },

  // à¸”à¸¶à¸‡ Log à¸‚à¹‰à¸­à¸œà¸´à¸”à¸žà¸¥à¸²à¸”à¸¥à¹ˆà¸²à¸ªà¸¸à¸”
  getLogs: async () => {
    return JSON.parse(localStorage.getItem('SYSTEM_ERROR_LOGS') || '[]');
  }
};

