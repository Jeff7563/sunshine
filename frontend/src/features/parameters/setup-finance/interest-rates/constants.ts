import type { IconType } from "react-icons";
import { FaPercent } from "react-icons/fa6";

export const FORM_GRID =
  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-5 items-start";

export type RateType = "interest" | "penalty";

export interface RateFormData {
  rate_value: number | "";
  effective_start_date: string;
  effective_end_date: string;
  is_active: boolean;
}

export interface RatesPageFormState {
  interest: RateFormData;
  penalty: RateFormData;
}

export const INITIAL_RATE_FORM: RateFormData = {
  rate_value: "",
  effective_start_date: new Date().toISOString().split("T")[0] || "",
  effective_end_date: "",
  is_active: true,
};

export const INITIAL_PAGE_FORM: RatesPageFormState = {
  interest: { ...INITIAL_RATE_FORM },
  penalty: { ...INITIAL_RATE_FORM },
};

export const RATE_TYPE_LABELS: Record<RateType, string> = {
  interest: "ดอกเบี้ย",
  penalty: "อัตราเบี้ยปรับ",
};

export const RATE_VALUE_LABELS: Record<RateType, string> = {
  interest: "อัตราดอกเบี้ย (%)",
  penalty: "อัตราเบี้ยปรับ (%)",
};

export const DATE_START_LABEL = "วันที่มีผล (เริ่มต้น)";
export const DATE_END_LABEL = "วันที่มีผล (สิ้นสุด)";
export const STATUS_LABEL = "สถานะการใช้งาน";
export const ACTIVE_STATUS_LABEL = "เปิดใช้งาน";
export const INACTIVE_STATUS_LABEL = "ปิดใช้งาน";

export const TABLE_TITLE = "รายการอัตราดอกเบี้ยและอัตราเบี้ยปรับ";
export const TABLE_SUBTITLE = "ข้อมูลดอกเบี้ยและอัตราเบี้ยปรับทั้งหมด";
export const SEARCH_PLACEHOLDER =
  "ค้นหาดอกเบี้ย, อัตราเบี้ยปรับ, อัตราดอกเบี้ย, อัตราเบี้ยปรับ...";

export const SEARCH_FIELDS = [
  "rateTypeLabel",
  "rateValueLabel",
  "rate_value",
] as const;

export interface CombinedRateRecord {
  id: number;
  rateType: RateType;
  rateTypeLabel: string;
  rateValueLabel: string;
  rate_value: number;
  effective_start_date: string;
  effective_end_date?: string | null;
  is_active: boolean;
}

export const getRateValueLabel = (rateType: RateType) =>
  RATE_VALUE_LABELS[rateType];

export const getStatusLabel = (isActive: boolean) =>
  isActive !== false ? ACTIVE_STATUS_LABEL : INACTIVE_STATUS_LABEL;

export const PAGE_ICON: IconType = FaPercent;
export const TABLE_ICON: IconType = FaPercent;
