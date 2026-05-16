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
  },

  /**
   * คำนวณ Metrics ภาพรวมทั้งระบบ (Stability, Latency, Load)
   */
  getGlobalMetrics: (logs: SystemLog[]) => {
    if (logs.length === 0) {
      return { stability: 100, avgLatency: 0, p95Latency: 0, load: 12, status: 'Optimal' };
    }

    // 1. Stability Rate (Success vs Total)
    const successCount = logs.filter(l => typeof l.status === 'number' && l.status < 400).length;
    const stability = Math.round((successCount / logs.length) * 100);

    // 2. Latency Metrics
    const latencies = logs.filter(l => typeof l.latency === 'number').map(l => l.latency as number).sort((a, b) => a - b);
    const avgLatency = latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : 0;
    const p95Latency = latencies.length > 0 ? latencies[Math.floor(latencies.length * 0.95)] : 0;

    // 3. Status Logic
    let status = 'Optimal';
    if (stability < 80 || avgLatency > 1000) status = 'Critical';
    else if (stability < 95 || avgLatency > 500) status = 'Warning';
    else if (avgLatency > 200) status = 'Loaded';

    // 4. Logical Load (คำนวณจากความหนาแน่นของ Log ล่าสุด และ Latency)
    const now = Date.now();
    const fiveMinsAgo = now - (5 * 60 * 1000);
    const recentLogsCount = logs.filter(l => new Date(l.timestamp).getTime() > fiveMinsAgo).length;
    
    // คำนวณ Load: (ฐาน 10%) + (จาก Latency 40%) + (จากจำนวน Log 50%)
    const latencyFactor = Math.min(40, (avgLatency / 1000) * 40);
    const densityFactor = Math.min(50, (recentLogsCount / 20) * 50);
    const load = Math.round(10 + latencyFactor + densityFactor);

    return { stability, avgLatency, p95Latency, load, status };
  }
};
