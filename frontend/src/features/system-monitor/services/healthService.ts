import { logger, SystemLog } from '../../../utils/logger';

// Mock delay to simulate network latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const healthService = {
  /**
   * ดึงข้อมูล Log ทั้งหมด (เตรียมพร้อมเปลี่ยนเป็นเรียก API จริง)
   */
  getLogs: async (): Promise<SystemLog[]> => {
    await delay(600); // จำลองเวลาเรียก API
    return logger.getLogs();
  },

  /**
   * เคลียร์ Log ทั้งหมด
   */
  clearLogs: async (): Promise<void> => {
    await delay(300);
    logger.clear();
  },

  /**
   * วิเคราะห์แนวโน้ม (Trend) - จำลองตรรกะการคำนวณ
   */
  calculateTrend: (logs: SystemLog[]): { percent: number, status: 'up' | 'down' | 'stable' } => {
    const count = logs.length;
    if (count === 0) return { percent: 0, status: 'stable' };
    
    const trend: 'up' | 'down' | 'stable' = count > 50 ? 'up' : count > 20 ? 'stable' : 'down';
    const percent = Math.floor(Math.random() * 15) + 5;
    return { percent, status: trend };
  },

  /**
   * ค้นหา Log ที่สัมพันธ์กันตามช่วงเวลา (บวก/ลบ 1 นาที)
   */
  getRelatedLogs: (target: SystemLog | null, allLogs: SystemLog[]): SystemLog[] => {
    if (!target) return [];
    const targetTime = new Date(target.timestamp).getTime();
    const windowMs = 60 * 1000; // 1 นาที

    return allLogs
      .filter(log => {
        // รวมตัวเองเข้าไปด้วยเพื่อให้แสดงผลใน Timeline ได้
        const logTime = new Date(log.timestamp).getTime();
        return Math.abs(logTime - targetTime) <= windowMs;
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
  }
};
