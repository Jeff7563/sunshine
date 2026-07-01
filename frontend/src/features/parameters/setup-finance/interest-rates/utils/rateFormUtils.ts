import type { SlInterestRateRecord } from "@/regionAPI/sl/sl_interest_rates/types";
import type { SlPenaltyRateRecord } from "@/regionAPI/sl/sl_penalty_rates/types";
import {
  INITIAL_RATE_FORM,
  RATE_TYPE_LABELS,
  RATE_VALUE_LABELS,
  DATE_END_LABEL,
  DATE_START_LABEL,
  STATUS_LABEL,
  ACTIVE_STATUS_LABEL,
  INACTIVE_STATUS_LABEL,
  type CombinedRateRecord,
  type RateFormData,
  type RatesPageFormState,
  type RateType,
} from "../constants";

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

export const combineRateRows = (
  interestItems: SlInterestRateRecord[],
  penaltyItems: SlPenaltyRateRecord[],
): CombinedRateRecord[] => {
  const interestRows: CombinedRateRecord[] = interestItems.map((item) => ({
    id: item.id,
    rateType: "interest",
    rateTypeLabel: RATE_TYPE_LABELS.interest,
    rateValueLabel: RATE_VALUE_LABELS.interest,
    rate_value: item.rate_value,
    effective_start_date: item.effective_start_date,
    effective_end_date: item.effective_end_date,
    is_active: item.is_active,
  }));

  const penaltyRows: CombinedRateRecord[] = penaltyItems.map((item) => ({
    id: item.id,
    rateType: "penalty",
    rateTypeLabel: RATE_TYPE_LABELS.penalty,
    rateValueLabel: RATE_VALUE_LABELS.penalty,
    rate_value: item.rate_value,
    effective_start_date: item.effective_start_date,
    effective_end_date: item.effective_end_date,
    is_active: item.is_active,
  }));

  return [...interestRows, ...penaltyRows];
};

export const toRatePayload = (formData: RateFormData) => ({
  rate_value: Number(formData.rate_value),
  effective_start_date: formData.effective_start_date,
  effective_end_date: formData.effective_end_date || null,
  is_active: formData.is_active,
});

export const hasRateValue = (formData: RateFormData) => formData.rate_value !== "";

export const getEditingTitle = (
  editingId: number | null,
  editingTarget: RateType | null,
) => {
  if (editingId !== null && editingTarget === "interest") {
    return "แก้ไขอัตราดอกเบี้ย";
  }
  if (editingId !== null && editingTarget === "penalty") {
    return "แก้ไขอัตราเบี้ยปรับ";
  }
  return "เพิ่มข้อมูลดอกเบี้ยและอัตราเบี้ยปรับ";
};

export const resetOtherSection = (target: RateType) =>
  target === "interest"
    ? { penalty: { ...INITIAL_RATE_FORM } }
    : { interest: { ...INITIAL_RATE_FORM } };

const buildSingleRatePreview = (
  target: RateType,
  data: RateFormData,
  includeType = false,
): Record<string, string | number> => {
  const preview: Record<string, string | number> = {
    [RATE_VALUE_LABELS[target]]: data.rate_value,
    [DATE_START_LABEL]: data.effective_start_date,
    [DATE_END_LABEL]: data.effective_end_date || "-",
    [STATUS_LABEL]: data.is_active ? ACTIVE_STATUS_LABEL : INACTIVE_STATUS_LABEL,
  };

  if (includeType) {
    return { ประเภท: RATE_TYPE_LABELS[target], ...preview };
  }

  return preview;
};

const prefixRatePreview = (
  sectionLabel: string,
  target: RateType,
  data: RateFormData,
): Record<string, string | number> => ({
  [`${sectionLabel} - ${RATE_VALUE_LABELS[target]}`]: data.rate_value,
  [`${sectionLabel} - ${DATE_START_LABEL}`]: data.effective_start_date,
  [`${sectionLabel} - ${DATE_END_LABEL}`]: data.effective_end_date || "-",
  [`${sectionLabel} - ${STATUS_LABEL}`]:
    data.is_active ? ACTIVE_STATUS_LABEL : INACTIVE_STATUS_LABEL,
});

export const buildRatesConfirmPreview = (
  formData: RatesPageFormState,
  editingId: number | null,
  editingTarget: RateType | null,
): Record<string, string | number> => {
  if (editingId !== null && editingTarget) {
    return buildSingleRatePreview(editingTarget, formData[editingTarget], true);
  }

  const interestFilled = hasRateValue(formData.interest);
  const penaltyFilled = hasRateValue(formData.penalty);

  if (interestFilled && penaltyFilled) {
    return {
      ...prefixRatePreview(RATE_TYPE_LABELS.interest, "interest", formData.interest),
      ...prefixRatePreview(RATE_TYPE_LABELS.penalty, "penalty", formData.penalty),
    };
  }

  if (interestFilled) {
    return buildSingleRatePreview("interest", formData.interest);
  }

  return buildSingleRatePreview("penalty", formData.penalty);
};

