import type { VehicleEditDetailFormData } from '@/regionAPI/st/st_stock_extras/types';

export const emptyForm: VehicleEditDetailFormData = {
  chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
  color: '', engine_size: '', contract_no: '', product_group: '',
  status: '', sale_type: '', new_engine_no: '',
  key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
  grade: '', grade_in: '', grade_out: '',
  receiver_code: '', mileage: '0', ref_no: '', transfer_no: '', transfer_date: '',
  edit_reason: ''
};

export const gradeOptions = [
  { value: 'A+', label: 'เกรด A+' },
  { value: 'A', label: 'เกรด A' },
  { value: 'B', label: 'เกรด B' },
  { value: 'C', label: 'เกรด C' },
  { value: 'D', label: 'เกรด D' }
];

export const saleTypeOptions = [
  { value: 'C', label: 'C - ขายสด' },
  { value: 'A', label: 'A - ส่งเอเย่นต์' },
  { value: 'F', label: 'F - ส่งไฟแนนซ์' },
  { value: 'H', label: 'H - เช่าซื้อ' }
];

export const defaultDetailForm: VehicleEditDetailFormData = {
  ...emptyForm,
  status: 'N',
  grade_in: 'A',
  grade_out: 'B',
  sale_type: 'C'
};
