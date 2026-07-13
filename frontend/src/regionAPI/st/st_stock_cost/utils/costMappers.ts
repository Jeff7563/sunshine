import type { StockCostFormData, CostVehicleItem, StockCostItem } from '../types';
import type { StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

/** แปลงรถที่ "พร้อมขาย" จากใบรับสินค้าให้เป็นแถวในตารางบันทึกต้นทุน */
export function mapReceiveToVehicleList(receive: StockReceiveItem): CostVehicleItem[] {
  const availableVehicles = receive.vehicles.filter(
    (v) => v.stock_status === 'พร้อมขาย' || !v.stock_status,
  );

  return availableVehicles.map((v) => ({
    id: v.id,
    chassis_no: v.chassis_no,
    engine_no: v.engine_no,
    brand: v.brand,
    model_desc: (v as unknown as Record<string, unknown>).model as string || v.model_desc || '',
    variant: ((v as unknown as Record<string, unknown>).variant as string) ?? '',
    product_type: ((v as unknown as Record<string, unknown>).product_type as string) ?? '',
    color: v.color,
    cc: ((v as unknown as Record<string, unknown>).cc as number) || v.engine_size,
    quantity: 1,
    cost_price: ((v as unknown as Record<string, unknown>).cost_price as number) || 0,
    sell_price_vat: v.sale_price_vat,
    registration_date: v.registration_date,
    manufacture_year: v.manufacture_year,
  }));
}

/** แปลง StockCostItem (ของที่บันทึกไว้แล้ว) ให้เป็น form data สำหรับตอนกดแก้ไข */
export function mapCostItemToFormData(item: StockCostItem, fallbackUserName: string): StockCostFormData {
  return {
    cost_code: item.cost_code,
    receive_ref_no: item.receive_ref_no,
    record_date: item.record_date,
    branch_id: item.branch_id,
    supplier_id: item.supplier_id,
    creditor_name: item.creditor_name,
    receiver_id: item.receiver_id ?? '',
    delivery_no: item.delivery_no ?? '',
    delivery_date: item.delivery_date ?? '',
    payment_type: item.payment_type || 2,
    credit_days: item.credit_days || 0,
    due_date: item.due_date || '',
    tax_invoice_no: item.tax_invoice_no || '',
    tax_invoice_date: item.tax_invoice_date || '',
    tax_received_date: item.tax_received_date || '',
    vat_rate: item.vat_rate || 7,
    status: item.status,
    note: item.note ?? '',
    cancel_reason: item.cancel_reason,
    cancelled_by: item.cancelled_by,
    cancelled_date: item.cancelled_date,
    amount_before_tax: item.amount_before_tax || 0,
    vat_amount: item.vat_amount || 0,
    total_amount_inc_tax: item.total_amount_inc_tax || 0,
    created_by: item.created_by || fallbackUserName || 'SYSADMIN',
    created_date: item.created_date ? new Date(item.created_date).toISOString() : new Date().toISOString(),
  };
}
