// Type definitions and constants for MRR module

export interface MrrFilter {
    branch_code: string;
    branch_name: string;
    month: string;
    year: string;
    contract_no: string;
    chassis_no: string;
}

export interface MrrData {
    cost_vehicle: number;
    cost_vehicle_operation: number;
    cost_discount: number;
    cost_sales_commission: number;
    cost_accessories: number;
    cost_debt_collection: number;
    cost_registration: number;
    cost_other_operation: number;
    cost_repair: number;
    cost_external_person: number;
    other_expenses: number;
    income_vehicle_sale: number;
    income_periodic_interest: number;
    income_interest_adjustment: number;
    income_debt_collection: number;
    income_registration: number;
    income_insurance_commission: number;
    income_prb_commission: number;
    income_parent_company_promotion: number;
    other_income: number;
}

export const CONTRACT_OPTIONS = ['CNT-2026-0001', 'CNT-2026-0002', 'CNT-2026-0003', 'CNT-2025-9981'];
export const CHASSIS_OPTIONS = ['MRHGB2120NY000001', 'MRHGB2120NY000002', 'MRHGB2120NY000003'];
export const MONTHS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
export const MONTH_NAMES: Record<string, string> = {
    '01': '?.?.', '02': '?.?.', '03': '??.?.', '04': '??.?.', '05': '?.?.', '06': '??.?.',
    '07': '?.?.', '08': '?.?.', '09': '?.?.', '10': '?.?.', '11': '?.?.', '12': '?.?.',
};

const now = new Date();
export const DEFAULT_MONTH = String(now.getMonth() + 1).padStart(2, '0');
export const DEFAULT_YEAR = String(now.getFullYear());
