export const FINANCE_INTEREST_RATE_OPTIONS = [
  { value: 0.99, label: "0.99%" },
  { value: 1.07, label: "1.07%" },
  { value: 1.59, label: "1.59%" },
  { value: 1.99, label: "1.99%" },
  { value: 2.49, label: "2.49%" },
  { value: 2.99, label: "2.99%" },
] as const;

export const FINANCE_INSTALLMENT_OPTIONS = [12, 24, 36, 48, 54] as const;

export const FINANCE_DOWN_PERCENT_OPTIONS = [
  { value: 0, label: "0%" },
  { value: 5, label: "5%" },
  { value: 10, label: "10%" },
  { value: 15, label: "15%" },
  { value: 20, label: "20%" },
  { value: 25, label: "25%" },
  { value: 30, label: "30%" },
] as const;

export const withCurrentOption = <T extends number>(
  options: readonly { value: T; label: string }[],
  current: number | null,
  formatLabel: (value: number) => string,
) => {
  if (current == null || options.some((o) => o.value === current)) {
    return [...options];
  }
  return [...options, { value: current as T, label: formatLabel(current) }];
};

export const withCurrentInstallmentOption = (current: number | null): number[] => {
  const base: number[] = [...FINANCE_INSTALLMENT_OPTIONS];
  if (current != null && !base.includes(current)) {
    base.push(current);
  }
  return base;
};
