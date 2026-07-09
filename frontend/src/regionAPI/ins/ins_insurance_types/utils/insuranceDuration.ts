import { OgSetInsurverseCompanyUpsertPayload } from '@/regionAPI/og/og_set_insurverse_company/types';
// คำนวณและ sync วันเปิดใช้ / วันหมดอายุ / ระยะเวลาประกัน — ใช้ในฟอร์มและตาราง InsuranceTypesPage
import type { OgSetInsurverseCompany } from "@/regionAPI/og/og_set_insurverse_company/types";

const parseISODate = (value: string) => {
  const parts = value.split("-").map(Number);
  const year = parts[0] ?? 0;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(year, month - 1, day);
};

const toISODateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// คำนวณจำนวนวันประกัน (รวมวันเริ่ม) — ใช้ตอนบันทึก, แสดงผลตาราง, โหลดข้อมูลแก้ไข
export const calcInsuranceTotalDays = (
  activationDate: string,
  expiryDate: string,
): number | undefined => {
  if (!activationDate || !expiryDate) return undefined;

  const start = parseISODate(activationDate);
  const end = parseISODate(expiryDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return undefined;
  }
  if (end < start) return undefined;

  return (
    Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
  );
};

// หาวันหมดอายุจากวันเปิดใช้ + จำนวนวัน — ใช้เมื่อเปลี่ยนวันเปิดใช้ในฟอร์ม
export const calcInsuranceExpiryDate = (
  activationDate: string,
  totalDays: number,
): string => {
  const end = parseISODate(activationDate);
  end.setDate(end.getDate() + totalDays - 1);
  return toISODateString(end);
};

// แสดงระยะเวลาเป็น "X วัน" — ใช้ในคอลัมน์ตารางและ InsuranceDetailModal
export const formatInsuranceDuration = (item: {
  insurance_duration_days?: number;
  insurance_activation_date?: string;
  insurance_expiry_date?: string;
}): string => {
  const totalDays =
    item.insurance_activation_date && item.insurance_expiry_date
      ? calcInsuranceTotalDays(
          item.insurance_activation_date,
          item.insurance_expiry_date,
        )
      : item.insurance_duration_days;

  return totalDays ? `${totalDays} วัน` : "-";
};

// ค่าช่อง "ระยะเวลาประกัน (วัน)" แบบ read-only ในฟอร์ม
export const getFormDurationDisplay = (form: OgSetInsurverseCompanyUpsertPayload): string => {
  const text = formatInsuranceDuration(form);
  return text === "-" ? "" : text;
};

// อัปเดตฟอร์มเมื่อเปลี่ยน "วันเปิดใช้" — sync วันหมดอายุหรือจำนวนวันอัตโนมัติ
export const applyActivationDateChange = (
  prev: OgSetInsurverseCompanyUpsertPayload,
  activation: string,
): OgSetInsurverseCompanyUpsertPayload => {
  const expiry = prev.insurance_expiry_date || "";

  if (activation && expiry) {
    return {
      ...prev,
      insurance_activation_date: activation,
      insurance_duration_days: calcInsuranceTotalDays(activation, expiry),
    };
  }

  if (activation && prev.insurance_duration_days) {
    return {
      ...prev,
      insurance_activation_date: activation,
      insurance_expiry_date: calcInsuranceExpiryDate(
        activation,
        prev.insurance_duration_days,
      ),
    };
  }

  return {
    ...prev,
    insurance_activation_date: activation,
    insurance_duration_days: undefined,
  };
};

// อัปเดตฟอร์มเมื่อเปลี่ยน "วันหมดอายุ" — คำนวณจำนวนวันใหม่
export const applyExpiryDateChange = (
  prev: OgSetInsurverseCompanyUpsertPayload,
  expiry: string,
): OgSetInsurverseCompanyUpsertPayload => {
  const activation = prev.insurance_activation_date || "";

  return {
    ...prev,
    insurance_expiry_date: expiry,
    insurance_duration_days:
      activation && expiry
        ? calcInsuranceTotalDays(activation, expiry)
        : undefined,
  };
};
