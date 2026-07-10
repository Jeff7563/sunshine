import type { SlInterestRateRecord } from "@/regionAPI/sl/sl_interest_rates/types";
import type { SlPenaltyRateRecord } from "@/regionAPI/sl/sl_penalty_rates/types";
import {
  ACTIVE_STATUS_LABEL,
  DATE_END_LABEL,
  DATE_START_LABEL,
  INACTIVE_STATUS_LABEL,
  RATE_VALUE_LABELS,
  STATUS_LABEL,
  TAB_TABLE_CONFIG,
  type RateFormData,
  type RateType,
} from '../constants';

const splitDate = (value?: string | null) =>
  value ? (value.split("T")[0] ?? "") : "";

export const recordToRateForm = (
  item: SlInterestRateRecord | SlPenaltyRateRecord,
): RateFormData => ({
  rate_value: item.rate_value,
  effective_start_date: splitDate(item.effective_start_date),
  effective_end_date: splitDate(item.effective_end_date),
  is_active: item.is_active ?? true,
});

export const toRatePayload = (formData: RateFormData) => ({
  rate_value: Number(formData.rate_value),
  effective_start_date: formData.effective_start_date,
  effective_end_date: formData.effective_end_date || undefined,
  is_active: formData.is_active,
});

export const getTabEditingTitle = (
  rateType: RateType,
  editingId: number | null,
) =>
  editingId !== null
    ? TAB_TABLE_CONFIG[rateType].formEditTitle
    : TAB_TABLE_CONFIG[rateType].formAddTitle;

export const buildSingleRateConfirmPreview = (
  rateType: RateType,
  data: RateFormData,
): Record<string, string | number> => ({
  [RATE_VALUE_LABELS[rateType]]: data.rate_value,
  [DATE_START_LABEL]: data.effective_start_date,
  [DATE_END_LABEL]: data.effective_end_date || "-",
  [STATUS_LABEL]: data.is_active ? ACTIVE_STATUS_LABEL : INACTIVE_STATUS_LABEL,
});
