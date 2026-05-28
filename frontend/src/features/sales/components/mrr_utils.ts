import { MrrData } from './mrr_types';

export function calcTotalCost(data: MrrData): number {
  return Object.values(data).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
}

export function calcTotalIncome(data: MrrData): number {
  return Object.values(data).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);
}

export function fmt(num: number): string {
  return new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
}
