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

export const withCurrentInstallmentOption = (
  base: readonly number[],
  current: number | null,
): number[] => {
  const options = [...base];
  if (current != null && !options.includes(current)) {
    options.push(current);
  }
  return options;
};
