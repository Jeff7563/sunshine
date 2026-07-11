import { VEHICLE_CONDITION, READY_TO_SELL, SYSTEM_USER } from '../constants';
import type { StockReceiveFormData, ReceiveVehicleFormData, StockReceiveItem } from '@/regionAPI/st/st_stock_receive/types';

const currentYear = new Date().getFullYear();

export const emptyReceiveForm: StockReceiveFormData = {
  receive_id: '', 
  receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0,
  supplier_id: '',
  creditor_name: '',
  delivery_no: '', 
  delivery_date: '', 
  warehouse_id: 0,
  invoice_no: '', 
  invoice_date: '', 
  invoice_issuer_name: '',
  condition: VEHICLE_CONDITION.NEW,
  source_from: READY_TO_SELL,
  vehicle_source: '',
  incoming_condition: '',
  outgoing_grade: '',
  status: 'pending', 
  remark: '',
  created_by: SYSTEM_USER.ADMIN,
  created_date: new Date().toISOString().split('T')[0],
};

export const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', 
  engine_no: '', 
  license_plate: '', 
  brand: '', 
  model_desc: '', 
  sub_model: '', 
  color: '',
  type_code: '', 
  engine_size: 0, 
  manufacture_year: currentYear, 
  mileage: 0,
  Tax_Expire_Dat: '', 
  location: '',
  sale_price_vat: 0, 
  receive_condition: '', 
  current_status: '', 
  source_from: '',
  vehicle_source: '',
  incoming_condition: '',
  outgoing_grade: '',
  accessories: [],
  remark: '',
  stock_status: READY_TO_SELL,
  aging_days: 0, 
  created_by: SYSTEM_USER.ADMIN, 
  created_date: new Date().toISOString(),
  cost_before_vat: 0, 
  cost_vat: 0, 
  cost_total: 0,
  repair_before_vat: 0, 
  repair_vat: 0, 
  repair_total: 0,
  total_before_vat: 0, 
  total_vat: 0, 
  total_cost: 0,
  tax_invoice_no: '', 
  tax_invoice_date: '',
  transfer_no: '', 
  transfer_date: '',
  credit_note_no: '', 
  credit_note_date: '',
  product_type: '',
  contract_no: ''
};

export const createReceiveFormWithUser = (userName: string): StockReceiveFormData => ({
  ...emptyReceiveForm,
  created_by: userName
});

export const createVehicleFormWithUser = (userName: string): ReceiveVehicleFormData => ({
  ...emptyVehicleForm,
  created_by: userName
});

export function mapStockReceiveItemToFormData(item: StockReceiveItem): StockReceiveFormData {
  return {
    receive_id: item.receive_id,
    receive_date: item.receive_date,
    branch_id: item.branch_id || 0,
    supplier_id: item.supplier_id || '',
    creditor_name: item.creditor_name || '',
    delivery_no: item.delivery_no || '',
    delivery_date: item.delivery_date || '',
    warehouse_id: item.warehouse_id || 0,
    invoice_no: item.invoice_no ?? '',
    invoice_date: item.invoice_date ?? '',
    invoice_issuer_name: item.invoice_issuer_name ?? '',
    is_separate_invoice: item.is_separate_invoice,
    condition: item.condition,
    source_from: item.source_from || READY_TO_SELL,
    vehicle_source: item.vehicle_source || '',
    incoming_condition: item.incoming_condition || '',
    outgoing_grade: item.outgoing_grade || '',
    status: item.status,
    remark: item.remark ?? '',
    cancel_reason: item.cancel_reason,
    cancelled_by: item.cancelled_by,
    cancelled_date: item.cancelled_date,
    created_by: item.created_by ?? SYSTEM_USER.UNKNOWN,
    created_date: item.created_date ?? item.receive_date,
  };
}
