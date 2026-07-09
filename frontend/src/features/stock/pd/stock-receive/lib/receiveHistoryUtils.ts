import { PdProductTypeVehicleItemRecord } from '@/regionAPI/pd/pd_product_type_vehicle/types';
import { PdVehicleSourceItemRecord } from '@/regionAPI/pd/pd_product_vehicle_source/types';
import type { ReceiveVehicleItem, StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';
import type { PdProductBrandRecord } from '@/regionAPI/pd/pd_product_brand/types';
import type { PdVehicleSourceItemRecord } from '@/regionAPI/pd/pd_product_vehicle_source/types';
import type { PdProductTypeVehicleItemRecord } from '@/regionAPI/pd/pd_product_type_vehicle/types';

export type ReceiveHistoryRow = {
  id: string;
  receiveItem: StockReceiveItem;
  vehicle: ReceiveVehicleItem;
};

export type ReceiveHistoryFilters = {
  searchTerm: string;
  statusFilter: 'all' | 'received' | 'pending' | 'cancelled';
  dateFrom: string;
  dateTo: string;
  conditions: string[];
  brands: string[];
  sources: string[];
  categories: string[];
};

export const defaultReceiveHistoryFilters = (): ReceiveHistoryFilters => ({
  searchTerm: '',
  statusFilter: 'all',
  dateFrom: '',
  dateTo: '',
  conditions: [],
  brands: [],
  sources: [],
  categories: [],
});

export function flattenReceiveToRows(items: StockReceiveItem[]): ReceiveHistoryRow[] {
  const rows: ReceiveHistoryRow[] = [];
  items.forEach((item) => {
    const vehicles = item.vehicles?.length ? item.vehicles : [];
    if (vehicles.length === 0) {
      rows.push({
        id: `${item.id}-empty`,
        receiveItem: item,
        vehicle: {
          id: 0,
          chassis_no: '',
          engine_no: '',
          license_plate: '',
          brand: '',
          model_desc: '',
          sub_model: '',
          color: '',
          type_code: '',
          engine_size: 0,
          manufacture_year: 0,
          mileage: 0,
          location: '',
          sale_price_vat: 0,
        },
      });
      return;
    }
    vehicles.forEach((v) => {
      rows.push({ id: `${item.id}-${v.id}`, receiveItem: item, vehicle: v });
    });
  });
  return rows;
}

export function collectFilterOptions(items: StockReceiveItem[]) {
  const brands = new Set<string>();
  const sources = new Set<string>();
  const categories = new Set<string>();

  items.forEach((item) => {
    if (item.source_from) categories.add(item.source_from);
    if (item.vehicle_source) sources.add(item.vehicle_source);
    (item.vehicles || []).forEach((v) => {
      if (v.brand) brands.add(v.brand);
      if (v.vehicle_source) sources.add(v.vehicle_source);
      if (v.source_from) categories.add(v.source_from);
    });
  });

  return {
    brandOptions: Array.from(brands).sort(),
    sourceOptions: Array.from(sources).sort(),
    categoryOptions: Array.from(categories).sort(),
    conditionOptions: ['รถใหม่', 'รถมือสอง'],
  };
}

export type FilterOptionItem = { value: string; label: string };

export function buildReceiveFilterOptions(
  items: StockReceiveItem[],
  master: {
    brands: PdProductBrandRecord[];
    vehicleSources: PdVehicleSourceItemRecord[];
    productTypes: PdProductTypeVehicleItemRecord[];
  },
) {
  const fromData = collectFilterOptions(items);

  const brandSet = new Set<string>(fromData.brandOptions);
  master.brands
    .filter((b) => b.is_active !== false)
    .forEach((b) => {
      const name = b.name.trim();
      if (name) brandSet.add(name);
    });

  const sourceMap = new Map<string, string>();
  master.vehicleSources
    .filter((s) => s.is_active)
    .forEach((s) => {
      const code = (s.code || '').trim();
      if (!code) return;
      sourceMap.set(code, s.name ? `${code} - ${s.name}` : code);
    });
  items.forEach((item) => {
    const code = (item.vehicle_source || '').trim();
    if (code) sourceMap.set(code, sourceMap.get(code) || code);
    (item.vehicles || []).forEach((v) => {
      const vc = (v.vehicle_source || '').trim();
      if (vc) sourceMap.set(vc, sourceMap.get(vc) || vc);
    });
  });

  const categoryMap = new Map<string, string>();
  master.productTypes
    .filter((pt) => pt.is_active)
    .forEach((pt) => {
      const code = (pt.code || '').trim();
      if (!code) return;
      categoryMap.set(code, pt.name ? `${code} - ${pt.name}` : code);
    });
  items.forEach((item) => {
    const code = (item.source_from || '').trim();
    if (code) categoryMap.set(code, categoryMap.get(code) || code);
    (item.vehicles || []).forEach((v) => {
      const vc = (v.source_from || '').trim();
      if (vc) categoryMap.set(vc, categoryMap.get(vc) || vc);
    });
  });

  const toSortedOptions = (map: Map<string, string>): FilterOptionItem[] =>
    Array.from(map.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'th'));

  return {
    conditionOptions: fromData.conditionOptions,
    brandOptions: Array.from(brandSet).sort((a, b) => a.localeCompare(b, 'th')),
    sourceOptions: toSortedOptions(sourceMap),
    categoryOptions: toSortedOptions(categoryMap),
  };
}

export function computeReceiveStats(items: StockReceiveItem[], rows: ReceiveHistoryRow[]) {
  const billIds = new Set(items.map((i) => i.id));
  const newCars = rows.filter(
    (r) => r.receiveItem.condition === 'รถใหม่' || r.vehicle.condition === 'รถใหม่',
  ).length;
  const usedCars = rows.filter(
    (r) => r.receiveItem.condition === 'รถมือสอง' || r.vehicle.condition === 'รถมือสอง',
  ).length;

  return {
    totalVehicles: rows.length,
    totalBills: billIds.size,
    newCars,
    usedCars,
    receivedBills: items.filter((i) => i.status === 'received').length,
    pendingBills: items.filter((i) => i.status === 'pending').length,
    cancelledBills: items.filter((i) => i.status === 'cancelled').length,
  };
}

export function getReceiveRowSortValue(row: ReceiveHistoryRow, key: string): string {
  const { receiveItem, vehicle } = row;
  switch (key) {
    case 'receive_id':
      return receiveItem.receive_id || '';
    case 'receive_date':
      return (receiveItem.receive_date || '').split('T')[0] ?? '';
    case 'chassis_no':
      return vehicle.chassis_no || '';
    case 'brand':
      return vehicle.brand || '';
    case 'model_desc':
      return vehicle.model_desc || '';
    case 'sub_model':
      return vehicle.sub_model || '';
    case 'color':
      return vehicle.color || '';
    case 'delivery_no':
      return receiveItem.delivery_no || '';
    case 'creditor_name':
      return receiveItem.creditor_name || '';
    case 'condition':
      return receiveItem.condition || vehicle.condition || '';
    case 'vehicle_source':
      return vehicle.vehicle_source || receiveItem.vehicle_source || '';
    case 'source_from':
      return vehicle.source_from || receiveItem.source_from || '';
    case 'status':
      return receiveItem.status || '';
    default:
      return '';
  }
}

export function sortReceiveHistoryRows(
  rows: ReceiveHistoryRow[],
  sortKey: string,
  direction: 'asc' | 'desc',
): ReceiveHistoryRow[] {
  return [...rows].sort((a, b) => {
    const av = getReceiveRowSortValue(a, sortKey);
    const bv = getReceiveRowSortValue(b, sortKey);
    const cmp = av.localeCompare(bv, 'th', { numeric: true, sensitivity: 'base' });
    return direction === 'asc' ? cmp : -cmp;
  });
}
