import api, { type StStockApiResponse } from '../st_stock_shared/api';
import type { StockReceiveItem, StockReceiveFormData, ReceiveVehicleFormData } from './types';

// endpoint จริงของ backend (module st_stock_receive)
const BASE = '/api/st/stock-receives';

// -----------------------------------------------------------------------------
// map: response จาก backend -> โครงสร้างที่ frontend ใช้ (StockReceiveItem)
// -----------------------------------------------------------------------------
const mapVehicleFromBackend = (v: any) => ({
  id: v.st_stock_receive_vehicle_id ?? v.id ?? 0,
  chassis_no: v.chassis_number ?? v.chassis_no ?? '',
  engine_no: v.engine_number ?? v.engine_no ?? '',
  license_plate: v.license_plate ?? '',
  brand: v.brand ?? '',
  model_desc: v.model_desc ?? '',
  sub_model: v.sub_model ?? '',
  color: v.color ?? '',
  brand_id: v.brand_id ?? undefined,
  model_id: v.model_id ?? undefined,
  submodel_id: v.submodel_id ?? undefined,
  color_id: v.color_id ?? undefined,
  type_code: v.type_code ?? '',
  engine_size: v.engine_size ?? 0,
  manufacture_year: v.manufacture_year ?? 0,
  mileage: v.mileage ?? 0,
  location: v.location ?? '',
  sale_price_vat: 0,
  cost_before_vat: Number(v.cost_before_vat ?? 0),
  cost_vat: Number(v.cost_vat ?? 0),
  cost_total: Number(v.cost_total ?? 0),
  repair_before_vat: Number(v.repair_before_vat ?? 0),
  repair_vat: Number(v.repair_vat ?? 0),
  repair_total: Number(v.repair_total ?? 0),
  total_before_vat: Number(v.total_before_vat ?? 0),
  total_vat: Number(v.total_vat ?? 0),
  total_cost: Number(v.total_cost ?? 0),
  tax_invoice_no: v.tax_invoice_no ?? '',
  tax_invoice_date: v.tax_invoice_date ?? '',
});

const mapFromBackend = (item: any): StockReceiveItem => ({
  id: item.st_stock_receive_id ?? item.id ?? 0,
  receive_id: item.receive_id ?? '',
  receive_date: item.receive_date ?? '',
  branch_id: item.branch_id ?? 0,
  branch_name: item.branch_name ?? '',
  supplier_id: item.supplier_id ?? '',
  creditor_name: item.creditor_name ?? '',
  delivery_no: item.delivery_no ?? '',
  delivery_date: item.delivery_date ?? '',
  warehouse_id: item.warehouse_id ?? 0,
  warehouse_name: item.warehouse_name ?? '',
  invoice_no: item.invoice_no ?? '',
  invoice_date: item.invoice_date ?? '',
  invoice_issuer_name: item.invoice_issuer_name ?? '',
  condition: item.condition ?? '',
  status: item.status ?? 'pending',
  vehicles: Array.isArray(item.vehicles) ? item.vehicles.map(mapVehicleFromBackend) : [],
});

// -----------------------------------------------------------------------------
// map: form (frontend) -> request body ที่ backend ต้องการ (id-based)
// backend struct: StockReceiveRequest { receive_id, ..., vehicles: [{ brand_id, model_id, ... }] }
// -----------------------------------------------------------------------------
const nz = (v: unknown): number | null =>
  v === undefined || v === null || v === '' ? null : Number(v);

const mapVehicleToBackend = (v: ReceiveVehicleFormData) => ({
  brand_id: Number(v.brand_id ?? 0),
  model_id: Number(v.model_id ?? 0),
  submodel_id: nz(v.submodel_id),
  color_id: Number(v.color_id ?? 0),
  chassis_number: v.chassis_no || null,
  engine_number: v.engine_no || null,
  license_plate: v.license_plate || null,
  type_code: v.type_code || null,
  engine_size: nz(v.engine_size),
  manufacture_year: nz(v.manufacture_year),
  mileage: nz(v.mileage),
  location: v.location || null,
  cost_before_vat: Number(v.cost_before_vat ?? 0),
  cost_vat: Number(v.cost_vat ?? 0),
  cost_total: Number(v.cost_total ?? 0),
  repair_before_vat: Number(v.repair_before_vat ?? 0),
  repair_vat: Number(v.repair_vat ?? 0),
  repair_total: Number(v.repair_total ?? 0),
  total_before_vat: Number(v.total_before_vat ?? 0),
  total_vat: Number(v.total_vat ?? 0),
  total_cost: Number(v.total_cost ?? 0),
  tax_invoice_no: v.tax_invoice_no || null,
  tax_invoice_date: v.tax_invoice_date || null,
  remark: v.remark || null,
});

const mapToBackend = (
  data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] },
) => ({
  receive_id: data.receive_id,
  receive_date: data.receive_date || null,
  status: data.status || 'pending',
  branch_id: nz(data.branch_id),
  warehouse_id: nz(data.warehouse_id),
  supplier_id: data.supplier_id || null,
  creditor_name: data.creditor_name || null,
  delivery_no: data.delivery_no || null,
  delivery_date: data.delivery_date || null,
  invoice_no: data.invoice_no || null,
  invoice_date: data.invoice_date || null,
  invoice_issuer_name: data.invoice_issuer_name || null,
  is_separate_invoice: !!data.is_separate_invoice,
  condition: data.condition || null,
  source_from: data.source_from || null,
  vehicle_source: data.vehicle_source || null,
  incoming_condition: data.incoming_condition || null,
  outgoing_grade: data.outgoing_grade || null,
  remark: data.remark || null,
  vehicles: (data.vehicles || []).map(mapVehicleToBackend),
});

export const stStockReceiveAPI = {
  getAll: async (): Promise<StockReceiveItem[]> => {
    const res = await api.get<StStockApiResponse<any[]>>(BASE);
    const rows = res.data?.data || [];
    return rows.map(mapFromBackend);
  },

  create: async (
    data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] },
  ): Promise<StockReceiveItem> => {
    const res = await api.post<StStockApiResponse<any>>(BASE, mapToBackend(data));
    const row = res.data?.data;
    if (!row) throw new Error('บันทึกข้อมูลการรับรถไม่สำเร็จ');
    return mapFromBackend(row);
  },

  getById: async (id: number | string): Promise<StockReceiveItem> => {
    // backend ยังไม่มี endpoint รายตัว — ดึงทั้งหมดแล้วค้นหา
    const all = await stStockReceiveAPI.getAll();
    const found = all.find(
      (i) => String(i.id) === String(id) || String(i.receive_id) === String(id),
    );
    if (!found) throw new Error('ไม่พบข้อมูลการรับสินค้า');
    return found;
  },

  // NOTE: backend ยังไม่มี endpoint update/delete รายบิล — ใช้ create + getAll เท่านั้นตอนนี้
  update: async (
    _id: number | string,
    data: StockReceiveFormData & { vehicles: ReceiveVehicleFormData[] },
  ): Promise<StockReceiveItem> => {
    // fallback: บันทึกเป็นบิลใหม่ (backend ยังไม่รองรับแก้ไข)
    return stStockReceiveAPI.create(data);
  },

  // backend ยังไม่มี delete — stub ไว้กันโค้ดเดิมพัง (ไม่ทำอะไรจริง)
  delete: async (_id: number | string): Promise<void> => {
    return;
  },
};

export default stStockReceiveAPI;
