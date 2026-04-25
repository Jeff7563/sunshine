import { useState, useCallback } from 'react';
import type { ChassisEditLog } from '../types';

/**
 * Hook สำหรับจัดการ Audit Log การแก้ไขเลขตัวถัง
 * บันทึกทุกครั้งที่มีการเปลี่ยนเลขตัวถัง พร้อมเหตุผล
 */
export const useChassisEditLog = () => {
  const [logs, setLogs] = useState<ChassisEditLog[]>([]);

  const addLog = useCallback((log: Omit<ChassisEditLog, 'log_id' | 'edit_date'>) => {
    const newLog: ChassisEditLog = {
      ...log,
      log_id: `CEL-${Date.now()}`,
      edit_date: new Date().toISOString(),
    };
    setLogs((prev) => [newLog, ...prev]);
    console.log('[ChassisEditLog] New log:', newLog);
    return newLog;
  }, []);

  const getLogs = useCallback(() => logs, [logs]);

  const getLogsByVehicle = useCallback(
    (vehicleId: string) => logs.filter((l) => l.vehicle_id === vehicleId),
    [logs]
  );

  return { logs, addLog, getLogs, getLogsByVehicle };
};
