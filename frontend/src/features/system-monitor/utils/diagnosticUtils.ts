import { SystemLog } from '../../../utils/logger';

export const getSuggestedFix = (log: SystemLog) => {
  // Common fixes
  if (log.status === 404) return 'ไม่พบ API: ตรวจสอบ URL หรือการลงทะเบียน Route ที่ Backend';
  if (log.status === 500) return 'Backend Error: ตรวจสอบ Error Log ที่ Server หรือเช็คการส่งค่า NULL เข้า Database';
  if (log.status === 401) return 'Session Expired: User ต้องทำการ Login ใหม่ หรือ Token หมดอายุ';
  
  // Specific for SystemStatus
  if (log.severity === 'critical' && log.status === 'UI_ERROR') return 'UI Crash Detected: ตรวจสอบ Error Boundary Log และเช็คการเข้าถึงตัวแปรแบบ Null';
  
  // Default fallback
  return 'แนะนำให้ตรวจสอบโครงสร้างข้อมูลที่ส่งไปว่าตรงตาม API Spec หรือไม่';
};

export const copyLogSummary = (log: SystemLog, Swal: any) => {
  const fix = getSuggestedFix(log);
  const summary = `🚨 SYSTEM ERROR REPORT\n--------------------\nMessage: ${log.message}\nPath: ${log.path}\nStatus: ${log.status}\nSeverity: ${log.severity}\nTime: ${new Date(log.timestamp).toLocaleString('th-TH')}\n--------------------\nSuggested Fix: ${fix}`;
  
  navigator.clipboard.writeText(summary);
  Swal.fire({
    icon: 'success',
    title: 'คัดลอกสำเร็จ!',
    text: 'สรุปปัญหาถูกบันทึกลง Clipboard แล้ว',
    timer: 1500,
    showConfirmButton: false,
    timerProgressBar: true,
    background: '#fff',
    color: '#1f2937',
  });
};
