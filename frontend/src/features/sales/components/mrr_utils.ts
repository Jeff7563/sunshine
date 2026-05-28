// Small utility helpers for MRR components (stub implementations)

export const calcTotalCost = (data: Record<string, number>) =>
  Object.values(data || {}).reduce((s, v) => s + (v || 0), 0);

export const calcTotalIncome = (data: Record<string, number>) =>
  Object.values(data || {}).reduce((s, v) => s + (v || 0), 0);

export const fmt = (n: number) =>
  n.toLocaleString('th-TH');
