// RegionAPI: Utility helpers
// File: ctm\ctm_customers\utils.ts
// Purpose: Pure functions for transforming customer data (no React, no API calls).

export const splitFullName = (fullName: string) => {
  const trimmed = fullName.trim();
  if (!trimmed) return { firstName: '', lastName: '' };
  const parts = trimmed.split(/\s+/);
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  };
};

export const calculateAgeFromBirthday = (birthday: string): string => {
  if (!birthday) return '';
  const [yearText, monthText, dayText] = birthday.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return '';
  const today = new Date();
  let years = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) {
    years -= 1;
  }
  return years >= 0 ? String(years) : '';
};

export const getLookupDisplay = (
  value: string,
  data: Record<string, unknown>[],
  valueKey: string,
  labelKey: string,
): string => {
  const selected = data.find((item) => String(item[valueKey] ?? '') === value);
  return selected ? String(selected[labelKey] ?? '') : '';
};
