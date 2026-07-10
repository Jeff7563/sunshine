import type { CtmAddressTypeRecord } from '@/regionAPI/ctm/ctm_address_type/types';
import type { PrFreebieRecord } from '@/regionAPI/pr/pr_freebie/types';

export interface AccessoryLineItem {
  id?: number;
  code: string;
  name: string;
  is_gift: 'Y' | 'N' | 'A';
  quantity: number;
  unit_price: number;
  discount?: number;
  source?: 'internal' | 'external';
  type?: 'internal' | 'external';
  stock_remain?: number;
  status?: 'normal' | 'pending';
}

export const findDefaultIdCardAddressType = (types: CtmAddressTypeRecord[]) =>
  types.find((t) => {
    const code = String(t.code ?? '').toLowerCase();
    const name = String(t.name ?? '');
    return (
      code === '1'
      || code.includes('id_card')
      || code.includes('idcard')
      || name.includes('บัตรประชาชน')
    );
  }) ?? types[0];

export const accessoryLineTotal = (acc: AccessoryLineItem) =>
  (Number(acc.unit_price ?? 0) * Number(acc.quantity ?? 0)) - Number(acc.discount ?? 0);

export const calcAccessorySummary = (
  accessories: AccessoryLineItem[],
  taxRate = 7,
  paidOnBehalfOverride?: number,
) => {
  const giftTotal = accessories
    .filter((a) => a.is_gift === 'Y')
    .reduce((sum, a) => sum + accessoryLineTotal(a), 0);
  const giftVat = giftTotal * (taxRate / 100);
  const nonGiftTotal = accessories
    .filter((a) => a.is_gift !== 'Y')
    .reduce((sum, a) => sum + accessoryLineTotal(a), 0);
  const accessoryTotal = accessories.reduce((sum, a) => sum + accessoryLineTotal(a), 0);
  const paidOnBehalf = paidOnBehalfOverride ?? accessories
    .filter((a) => (a.type ?? a.source) === 'external')
    .reduce((sum, a) => sum + accessoryLineTotal(a), 0);

  return {
    giftTotal,
    giftVat,
    nonGiftTotal,
    accessoryTotal,
    paidOnBehalf,
    totalWithGift: accessoryTotal + giftVat,
  };
};

export const findFreebieByCode = <T extends { freebie_code: string }>(
  catalog: T[],
  code: string,
): T | undefined =>
  catalog.find((f) => String(f.freebie_code).trim().toLowerCase() === String(code).trim().toLowerCase());

export interface VehicleGiftSetItem {
  id: number;
  brand_id: number;
  brand_name: string;
  model_id: number;
  model_name: string;
  freebie_ids: number[];
  freebie_names?: string;
}

export const loadVehicleGiftSets = (): VehicleGiftSetItem[] => {
  try {
    const raw = localStorage.getItem('setup_vehicle_gift');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const matchVehicleGiftSet = (
  sets: VehicleGiftSetItem[],
  brand: string,
  model: string,
) => sets.find((s) => {
  const brandMatch = !brand || String(s.brand_name).toLowerCase() === String(brand).toLowerCase()
    || String(s.brand_id) === String(brand);
  const modelMatch = !model || String(s.model_name).toLowerCase() === String(model).toLowerCase()
    || String(s.model_id) === String(model);
  return brandMatch && modelMatch;
});

export const freebiesToAccessories = (
  freebies: PrFreebieRecord[],
  freebieIds: number[],
  stockMap: Record<string, number> = {},
): Omit<AccessoryLineItem, 'id'>[] =>
  freebieIds
    .map((freebieId) => freebies.find((f) => f.pr_freebie_id === freebieId))
    .filter(Boolean)
    .map((f) => {
      const stock = stockMap[f!.freebie_code] ?? 0;
      return {
        code: f!.freebie_code,
        name: f!.freebie_name,
        is_gift: 'Y' as const,
        quantity: 1,
        unit_price: Number(f!.amount ?? 0),
        discount: 0,
        source: 'internal' as const,
        type: 'internal' as const,
        stock_remain: stock,
        status: stock > 0 ? 'normal' as const : 'pending' as const,
      };
    });
