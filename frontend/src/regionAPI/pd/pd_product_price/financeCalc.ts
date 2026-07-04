import type { PdProductPriceFinanceSection } from './types';

export const calcFinanceDerived = (
  finance: PdProductPriceFinanceSection,
): PdProductPriceFinanceSection => {
  const financeAmount = finance.finance_amount;
  const downPercent = finance.down_percent;

  let downPayment: number | null = null;
  let financeAfterDown: number | null = null;

  if (financeAmount != null && downPercent != null) {
    downPayment = Math.round(financeAmount * (downPercent / 100) * 100) / 100;
    financeAfterDown = Math.max(financeAmount - downPayment, 0);
  } else if (financeAmount != null) {
    financeAfterDown = financeAmount;
  }

  const installments = finance.installment_count ?? 0;
  const rate = finance.interest_rate ?? 0;
  let installmentAmount: number | null = null;

  if (financeAfterDown != null && financeAfterDown > 0 && installments > 0) {
    const monthlyRate = rate / 100;
    if (monthlyRate > 0) {
      const factor = Math.pow(1 + monthlyRate, installments);
      installmentAmount =
        (financeAfterDown * monthlyRate * factor) / (factor - 1);
    } else {
      installmentAmount = financeAfterDown / installments;
    }
    installmentAmount = Math.round(installmentAmount * 100) / 100;
  }

  return {
    ...finance,
    down_payment: downPayment,
    finance_after_down: financeAfterDown,
    installment_amount: installmentAmount,
  };
};
