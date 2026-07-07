// RegionAPI: Finance field select options
// File: pd\pd_product_price\financeFieldOptionsApi.ts
//
// หน้าที่:
// - เรียก API เพื่อดึงรายการตัวเลือก %ดาวน์ / ดอกเบี้ย / จำนวนงวด สำหรับฟอร์มราคามาตรฐาน
// - แปลง response จาก backend เป็น FinanceSelectOption[] ให้ UI ใช้กับ InlineCreateSelect
//
// Endpoints:
// - ดอกเบี้ย (เชื่อมแล้ว): GET /api/sl/interest-rates ผ่าน slInterestRateAPI
// - %ดาวน์ (รอ backend):   GET /api/pd/pd_product_setup_price/finance-down-percents
// - จำนวนงวด (รอ backend): GET /api/pd/pd_product_setup_price/finance-installment-months
//
// เชื่อมกับ:
// - Hook: useFinanceFieldOptions.ts
// - UI: FinancePriceSection.tsx, InstallmentCalculatorModal.tsx (ผ่าน hook)
// - หน้าตั้งค่าดอกเบี้ย master: /parameters/setup-finance/interest-rates

import { requestJson } from '../../shared';
import { slInterestRateAPI } from '../../sl/sl_interest_rates/api';
import type { SlInterestRateRecord } from '../../sl/sl_interest_rates/types';
import { type PdApiResponse, unwrapPdRows } from '../pd_shared';

export interface FinanceSelectOption {
  value: number;
  label: string;
}

/** รองรับทั้ง array ตัวเลข หรือ object จาก backend */
export type FinanceNumericOptionRow =
  | number
  | { value: number; label?: string; name?: string };

const ENDPOINTS = {
  /** @todo เชื่อม backend เมื่อพร้อม */
  downPercents: '/api/pd/pd_product_setup_price/finance-down-percents',
  /** @todo เชื่อม backend เมื่อพร้อม */
  installmentMonths: '/api/pd/pd_product_setup_price/finance-installment-months',
} as const;

export const normalizeFinanceNumericOptions = (
  rows: FinanceNumericOptionRow[],
  formatLabel: (value: number) => string,
): FinanceSelectOption[] => {
  const seen = new Set<number>();
  const options: FinanceSelectOption[] = [];

  for (const row of rows) {
    const value = typeof row === 'number' ? row : row.value;
    if (!Number.isFinite(value) || seen.has(value)) continue;
    seen.add(value);
    const label =
      typeof row === 'object' && row.label
        ? row.label
        : typeof row === 'object' && row.name
          ? row.name
          : formatLabel(value);
    options.push({ value, label });
  }

  return options.sort((a, b) => a.value - b.value);
};

export const mapInterestRateRecordsToOptions = (
  records: SlInterestRateRecord[],
): FinanceSelectOption[] => {
  const seen = new Set<number>();
  const options: FinanceSelectOption[] = [];

  for (const record of records) {
    if (record.is_active === false) continue;
    const value = record.rate_value;
    if (!Number.isFinite(value) || seen.has(value)) continue;
    seen.add(value);
    options.push({ value, label: `${value}%` });
  }

  return options.sort((a, b) => a.value - b.value);
};

const fetchNumericOptions = async (
  endpoint: string,
  formatLabel: (value: number) => string,
): Promise<FinanceSelectOption[]> => {
  const res = await requestJson<
    PdApiResponse<FinanceNumericOptionRow[]> | FinanceNumericOptionRow[]
  >(endpoint, { method: 'GET' }, `Failed to fetch ${endpoint}`);
  return normalizeFinanceNumericOptions(unwrapPdRows(res), formatLabel);
};

export const financeFieldOptionsAPI = {
  /** มี API แล้ว — /api/sl/interest-rates */
  listInterestRateOptions: async (): Promise<FinanceSelectOption[]> => {
    const records = await slInterestRateAPI.listRates();
    return mapInterestRateRecordsToOptions(records);
  },

  /** @todo เชื่อม backend — คืน [] จนกว่า endpoint พร้อม */
  listDownPercentOptions: async (): Promise<FinanceSelectOption[]> =>
    fetchNumericOptions(ENDPOINTS.downPercents, (v) => `${v}%`),

  /** @todo เชื่อม backend — คืน [] จนกว่า endpoint พร้อม */
  listInstallmentMonthOptions: async (): Promise<FinanceSelectOption[]> =>
    fetchNumericOptions(ENDPOINTS.installmentMonths, (v) => `${v} งวด`),
};
