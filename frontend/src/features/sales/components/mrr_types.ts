// เล็กๆ สำหรับโมดูล MRR types (stub)
// ถ้าต้องการรายละเอียดเพิ่มเติม ให้ย้ายมาแก้จากแหล่งข้อมูลจริง

export type MrrData = Record<string, number>;

export type RowDef = { label: string; field: keyof MrrData; readOnly?: boolean } | null;

export interface MrrFilter {
    branch_code?: string;
    month?: number;
    year?: string;
    contract_no?: string;
    chassis_no?: string;
}

export const CONTRACT_OPTIONS: string[] = [];
export const CHASSIS_OPTIONS: string[] = [];

export const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
export const MONTH_NAMES = [
    '', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
];

export const DEFAULT_MONTH = 1;
export const DEFAULT_YEAR = new Date().getFullYear();
