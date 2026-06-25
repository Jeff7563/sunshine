// เล็กๆ สำหรับโมดูล MRR types (stub)
// ถ้าต้องการรายละเอียดเพิ่มเติม ให้ย้ายมาแก้จากแหล่งข้อมูลจริง

export interface MrrData {
  [key: string]: any;
}
export interface RowDef {
  field: string;
  label: string;
  isTotal?: boolean;
}
export interface MrrFilter {
  branch_code?: string;
  month: number;
  year: number;
  contract_no?: string;
  chassis_no?: string;
}
export const MONTH_NAMES: Record<number, string> = {
  1: 'มกราคม', 2: 'กุมภาพันธ์', 3: 'มีนาคม', 4: 'เมษายน',
  5: 'พฤษภาคม', 6: 'มิถุนายน', 7: 'กรกฎาคม', 8: 'สิงหาคม',
  9: 'กันยายน', 10: 'ตุลาคม', 11: 'พฤศจิกายน', 12: 'ธันวาคม'
};
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const CONTRACT_OPTIONS = ['CT001', 'CT002'];
export const CHASSIS_OPTIONS = ['CH001', 'CH002'];
