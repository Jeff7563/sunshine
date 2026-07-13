import type { ConfirmHeaderField } from '@/utils/alerts/vehicleConfirmAlert';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';

/** สร้างรายการ header field แสดงในกล่องยืนยันก่อนบันทึกใบรับสินค้า */
export function buildReceiveConfirmHeaderFields(
  formData: StockReceiveFormData,
  branchName: string,
  warehouseName: string,
): ConfirmHeaderField[] {
  return [
    {
      label: 'เลขที่ใบรับรถ',
      value:
        formData.receive_id ||
        '<span class="text-slate-400 font-normal italic">รอสร้างอัตโนมัติ</span>',
    },
    {
      label: 'ผู้บันทึก / วันที่บันทึก',
      value: `${formData.created_by || '-'} <span class="font-normal text-slate-500">(${formData.created_date || '-'})</span>`,
    },
    { label: 'สาขารับเข้า', value: branchName },
    { label: 'คลังสินค้า', value: warehouseName },
    {
      label: 'รหัส/ชื่อผู้จำหน่าย',
      value: `${formData.supplier_id ? `[${formData.supplier_id}] ` : ''}${formData.creditor_name || '-'}`,
    },
    { label: 'วันที่รับเข้า', value: formData.receive_date || '-' },
    {
      label: 'ใบส่งสินค้า / วันที่',
      value: `${formData.delivery_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.delivery_date || '-'})</span>`,
    },
    {
      label: 'ใบกำกับภาษี / วันที่',
      value: `${formData.invoice_no || '-'} <span class="font-normal text-slate-500 text-[11px]">(${formData.invoice_date || '-'})</span>`,
    },
    { label: 'ผู้ออกใบกำกับภาษี', value: formData.invoice_issuer_name || '-' },
    { label: 'สภาพรถ', value: formData.condition || '-' },
    { label: 'กลุ่มประเภทสินค้ารถ', value: formData.source_from || '-' },
    { label: 'หมายเหตุ', value: formData.remark || '-' },
  ];
}

/** เติมค่า default ให้ครบทุก field ก่อนส่ง vehicle เข้า DB ตอนบันทึกใบรับสินค้า */
export function normalizeReceiveVehicleForSave(
  v: ReceiveVehicleItem,
  formData: StockReceiveFormData,
): ReceiveVehicleFormData {
  return {
    ...v,
    license_plate: v.license_plate ?? '',
    sub_model: v.sub_model ?? '',
    type_code: v.type_code ?? '',
    Tax_Expire_Dat: v.Tax_Expire_Dat ?? '',
    receive_condition: v.receive_condition ?? '',
    current_status: v.current_status ?? '',
    source_from: v.source_from ?? '',
    vehicle_source: v.vehicle_source ?? formData.vehicle_source ?? '',
    incoming_condition: v.incoming_condition ?? formData.incoming_condition ?? '',
    outgoing_grade: v.outgoing_grade ?? formData.outgoing_grade ?? '',
    accessories: v.accessories ?? [],
    remark: v.remark ?? '',
    aging_days: v.aging_days ?? 0,
    created_by: v.created_by ?? formData.created_by,
    created_date: v.created_date ?? formData.created_date,
    cost_before_vat: v.cost_before_vat ?? 0,
    cost_vat: v.cost_vat ?? 0,
    cost_total: v.cost_total ?? 0,
    repair_before_vat: v.repair_before_vat ?? 0,
    repair_vat: v.repair_vat ?? 0,
    repair_total: v.repair_total ?? 0,
    total_before_vat: v.total_before_vat ?? 0,
    total_vat: v.total_vat ?? 0,
    total_cost: v.total_cost ?? 0,
    tax_invoice_no: v.tax_invoice_no ?? '',
    tax_invoice_date: v.tax_invoice_date ?? '',
    transfer_no: v.transfer_no ?? '',
    transfer_date: v.transfer_date ?? '',
    credit_note_no: v.credit_note_no ?? '',
    credit_note_date: v.credit_note_date ?? '',
    product_type: v.product_type ?? '',
  };
}
