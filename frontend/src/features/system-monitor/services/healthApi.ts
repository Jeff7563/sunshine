import api from '../../../services/api';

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
      // พยายามเรียก endpoint พื้นฐานเพื่อเช็คว่า backend ยังอยู่ไหม[[]]
      // ในที่นี้สมมติว่าเป็น /auth/me หรือถ้ามี /health ก็จะดีมาก
      await api.get('/auth/me');
      return {
        id: 'backend',
        name: 'API หลัก (Backend)',
        status: 'online',
        message: 'เชื่อมต่อสำเร็จ',
        lastCheck: new Date().toISOString(),
        latency: Date.now() - start,
      };
    } catch (error: any) {
      return {
        id: 'backend',
        name: 'API หลัก (Backend)',
        status: 'offline',
        message: error.message || 'การเชื่อมต่อล้มเหลว',
        lastCheck: new Date().toISOString(),
        latency: Date.now() - start,
      };
    }
  },

  checkExternalServices: async (): Promise<HealthStatus[]> => {
    // จำลองการเช็ค Third-party services อื่นๆ
    return [
      {
        id: 'db',
        name: 'ฐานข้อมูล (Database)',
        status: 'online',
        message: 'ทำงานปกติ',
        lastCheck: new Date().toISOString(),
        latency: 12,
        details: [
          { label: 'Database', value: 'SQL Server 2022' },
          { label: 'Connections', value: '45 Active' }
        ]
      },
      {
        id: 'redis',
        name: 'ระบบแคช (Redis)',
        status: 'online',
        message: 'เชื่อมต่อแล้ว',
        lastCheck: new Date().toISOString(),
        latency: 2,
        details: [
          { label: 'Memory', value: '1.2 GB / 4.0 GB' },
          { label: 'Clients', value: '12 Connected' }
        ]
      },
      {
        id: 'storage',
        name: 'ระบบเก็บไฟล์ (Storage)',
        status: 'online',
        message: 'พร้อมใช้งาน',
        lastCheck: new Date().toISOString(),
        details: [
          { label: 'Provider', value: 'AWS S3 (Singapore)' },
          { label: 'Used Space', value: '450 GB / 1 TB' }
        ]
      }
    ];
  },

  // บันทึก Log ข้อผิดพลาด (จำลองการส่งไป Backend)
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

  // ดึง Log ข้อผิดพลาดล่าสุด
  getLogs: async () => {
    return JSON.parse(localStorage.getItem('SYSTEM_ERROR_LOGS') || '[]');
  }
};
