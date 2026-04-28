export interface RepairRecord {
  id: string;
  date: string;
  branch: string;
  cost: number;
  tax: number;
  total: number;
  staff: string;
  tech: string;
  status: 'ปกติ' | 'ยกเลิก';
}

export const mockRepairData: RepairRecord[] = [
  { id: 'JOB-2023-001', date: '15/10/2023', branch: '001 - สำนักงานใหญ่', cost: 1500, tax: 105, total: 1605, staff: 'พงศธร', tech: 'สมชาย', status: 'ปกติ' },
  { id: 'JOB-2023-005', date: '20/10/2023', branch: '002 - สาขาบางนา', cost: 3200, tax: 224, total: 3424, staff: 'วิไลลักษณ์', tech: 'สมชาย', status: 'ปกติ' },
  { id: 'JOB-2023-012', date: '02/11/2023', branch: '001 - สำนักงานใหญ่', cost: 850, tax: 59.5, total: 909.5, staff: 'พงศธร', tech: 'วิชัย', status: 'ยกเลิก' },
];
