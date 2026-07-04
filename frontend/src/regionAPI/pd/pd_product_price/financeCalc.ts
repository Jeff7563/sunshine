import type { PdProductPriceFinanceSection } from './types';

const round2 = (n: number) => Math.round(n * 100) / 100;

/** ปัดขึ้นทุก 100 บาท (เช่น 6470 → 6500) */
export const ceilToHundred = (n: number) => Math.ceil(n / 100) * 100;

/**
 * สูตร: ยอดจัด - %ดาวน์ = ดาวน์
 * โดย %ดาวน์ = ส่วนที่เหลือหลังหักเปอร์เซ็นต์ดาวน์ = ยอดจัด × (100 - %) / 100
 * ดังนั้น ดาวน์ = ยอดจัด - [ยอดจัด × (100 - %) / 100]
 * ตัวอย่าง: 64700 - (64700 × 90/100) = 64700 - 58230 = 6470
 */
export const calcDownPaymentExact = (
  financeAmount: number,
  downPercent: number,
): number => {
  const portionAfterDownPercent = round2(
    financeAmount * ((100 - downPercent) / 100),
  );
  return round2(financeAmount - portionAfterDownPercent);
};

/**
 * สูตร flat interest:
 * ดอกเบี้ยทำสัญญา = ยอดจัดหลังดาวน์ × (อัตรา/100) × จำนวนงวด
 * ค่างวดต่อเดือน = ดอกเบี้ยทำสัญญา / จำนวนงวด (ไม่ปัดเศษ)
 */
const calcFlatInterest = (
  financeAfterDown: number,
  installments: number,
  ratePercent: number,
): { contractInterest: number; installmentAmount: number } | null => {
  if (financeAfterDown <= 0 || installments <= 0) return null;

  const contractInterest =
    financeAfterDown * (ratePercent / 100) * installments;
  const installmentAmount = contractInterest / installments;

  return { contractInterest, installmentAmount };
};

export const calcFinanceDerived = (
  finance: PdProductPriceFinanceSection,
): PdProductPriceFinanceSection => {
  const financeAmount = finance.finance_amount;
  const downPercent = finance.down_percent;

  let downPayment: number | null = null;
  let financeAfterDown: number | null = null;

  if (financeAmount != null && downPercent != null) {
    // ยอดจัด - %ดาวน์ = ดาวน์ (ปกติ) → ปัดขึ้น 100
    const exactDown = calcDownPaymentExact(financeAmount, downPercent);
    downPayment = ceilToHundred(exactDown);
    // ยอดจัด - ดาวน์ปัดเศษ = ยอดจัดหลังดาวน์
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
  /** ดาวน์ปกติ — จากสูตร ยอดจัด - %ดาวน์ หรือกรอกเอง */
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
    // ยอดจัด - %ดาวน์ = ดาวน์
    downPaymentExact = calcDownPaymentExact(vehiclePrice, downPercent);
  }

  if (downPaymentExact == null) return empty;

  const downPaymentRounded = ceilToHundred(downPaymentExact);
  // ยอดจัด - ดาวน์ปัดเศษ = ยอดจัดหลังดาวน์
  const financeAfterDown = Math.max(vehiclePrice - downPaymentRounded, 0);

  const installments = installmentCount ?? 0;
  const flat = calcFlatInterest(
    financeAfterDown,
    installments,
    interestRate ?? 0,
  );

  return {
    downPaymentExact,
    downPaymentRounded,
    financeAfterDown,
    contractInterest: flat?.contractInterest ?? null,
    installmentAmount: flat?.installmentAmount ?? null,
  };
};
