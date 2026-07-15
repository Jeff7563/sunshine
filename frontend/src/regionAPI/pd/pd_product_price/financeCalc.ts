import type { PdProductPriceFinanceSection } from './types';

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * ปัดใกล้สุดหลักร้อย (หลักหน่วยของสิบ ≥ 5 ปัดขึ้น, < 5 ปัดลง)
 * ตัวอย่าง: 3550 → 3600, 3015 → 3000, 4680 → 4700
 */
export const roundDownPayment = (n: number) => Math.round(n / 100) * 100;

/**
 * สูตร 1: ยอดจัด × %ดาวน์ = ดาวน์ (ไม่ปัดเศษ)
 * ตัวอย่าง: 64700 × 10% = 6470
 */
export const calcDownPaymentExact = (
  financeAmount: number,
  downPercent: number,
): number => round2(financeAmount * (downPercent / 100));

/**
 * สูตร 3–4 (flat interest):
 * ดอกเบี้ยทำสัญญา = ยอดจัดหลังดาวน์ × (อัตรา/100) × จำนวนงวด
 * ค่างวดต่อเดือน = (ยอดจัดหลังดาวน์ + ดอกเบี้ยทำสัญญา) / จำนวนงวด (ไม่ปัดเศษ)
 */
const calcFlatInterest = (
  financeAfterDown: number,
  installments: number,
  ratePercent: number,
): { contractInterest: number; installmentAmount: number } | null => {
  if (financeAfterDown <= 0 || installments <= 0) return null;
  const contractInterest =
    financeAfterDown * (ratePercent / 100) * installments;
  const installmentAmount =
    (financeAfterDown + contractInterest) / installments;

  return { contractInterest, installmentAmount };
};

/**
 * คำนวณฟิลด์อนุพันธ์ในฟอร์มเงินผ่อน
 * สูตร 2: ยอดจัด − ดาวน์(ปัดเศษ) = ยอดจัดหลังดาวน์
 */
export const calcFinanceDerived = (
  finance: PdProductPriceFinanceSection,
): PdProductPriceFinanceSection => {
  const financeAmount = finance.finance_amount;
  const downPercent = finance.down_percent;

  let downPayment: number | null = null;
  let financeAfterDown: number | null = null;

  if (financeAmount != null && downPercent != null) {
    const exactDown = calcDownPaymentExact(financeAmount, downPercent);
    downPayment = roundDownPayment(exactDown);
    financeAfterDown = Math.max(financeAmount - downPayment, 0);
  } else if (financeAmount != null) {
    financeAfterDown = financeAmount;
  }

  const flat = calcFlatInterest(
    financeAfterDown ?? 0,
    finance.installment_count ?? 0,
    finance.interest_rate ?? 0,
  );

  return {
    ...finance,
    down_payment: downPayment,
    finance_after_down: financeAfterDown,
    installment_amount: flat?.installmentAmount ?? null,
  };
};

export interface InstallmentPreviewInput {
  vehiclePrice: number | null;
  downPercent: number | null;
  /** ดาวน์ (ไม่ปัด) — จาก ยอดจัด × % หรือกรอกเอง */
  downPayment: number | null;
  interestRate: number | null;
  installmentCount: number | null;
}

export interface InstallmentPreviewResult {
  downPaymentExact: number | null;
  downPaymentRounded: number | null;
  financeAfterDown: number | null;
  contractInterest: number | null;
  installmentAmount: number | null;
}

/** คำนวณใหม่จากดาวน์ปัดเศษที่แก้ไข — ดาวน์ไม่ปัดคงเดิม */
export const recalcFromRoundedDown = (input: {
  vehiclePrice: number;
  downPaymentExact: number;
  downPaymentRounded: number;
  interestRate: number;
  installmentCount: number;
}): InstallmentPreviewResult => {
  const financeAfterDown = Math.max(
    input.vehiclePrice - input.downPaymentRounded,
    0,
  );
  const flat = calcFlatInterest(
    financeAfterDown,
    input.installmentCount,
    input.interestRate,
  );

  return {
    downPaymentExact: input.downPaymentExact,
    downPaymentRounded: input.downPaymentRounded,
    financeAfterDown,
    contractInterest: flat?.contractInterest ?? null,
    installmentAmount: flat?.installmentAmount ?? null,
  };
};

/** คำนวณค่างวดสำหรับ popup — รองรับดาวน์แบบ % หรือกรอกยอดเอง */
export const calcInstallmentPreview = (
  input: InstallmentPreviewInput,
): InstallmentPreviewResult => {
  const { vehiclePrice, downPercent, interestRate, installmentCount } = input;
  let downPaymentExact = input.downPayment;

  const empty: InstallmentPreviewResult = {
    downPaymentExact: null,
    downPaymentRounded: null,
    financeAfterDown: null,
    contractInterest: null,
    installmentAmount: null,
  };

  if (vehiclePrice == null) return empty;

  if (downPercent != null) {
    downPaymentExact = calcDownPaymentExact(vehiclePrice, downPercent);
  }

  if (downPaymentExact == null) return empty;

  const downPaymentRounded = roundDownPayment(downPaymentExact);

  return recalcFromRoundedDown({
    vehiclePrice,
    downPaymentExact,
    downPaymentRounded,
    interestRate: interestRate ?? 0,
    installmentCount: installmentCount ?? 0,
  });
};

/** ข้อมูลจากเครื่องคำนวณค่างวด → นำเข้าฟอร์มตั้งราคามาตรฐาน */
export interface InstallmentCalculatorApplyPayload {
  product_type_id: number;
  brand_id: number;
  model_id: number;
  design_style_id: number;
  finance_amount: number;
  down_percent: number | null;
  down_payment: number;
  finance_after_down: number;
  interest_rate: number;
  installment_count: number;
  installment_amount: number;
  cash_price: number | null;
  remark: string;
}
