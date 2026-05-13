import type { StatusItem, StatusFormData } from '../types';

export const STATUS_MOCK_DATA: StatusItem[] = [
  { id:1, status_id: 1, status_name: 'พร้อมจำหน่าย', warehouse_id: 1, isActive: true, is_active: true },
  { id:2, status_id: 2, status_name: 'อยู่ระหว่างซ่อมแซม', warehouse_id: 1, isActive: true, is_active: true },
  { id:3, status_id: 3, status_name: 'อยู่ระหว่างตรวจสอบ', warehouse_id: 2, isActive: true, is_active: true },
  { id:4, status_id: 4, status_name: 'ขายแล้ว', warehouse_id: 2, isActive: true, is_active: true },
  { id:5, status_id: 5, status_name: 'ตัดออก', warehouse_id: 3, isActive: false, is_active: false },
];

export const STATUS_INITIAL_FORM: StatusFormData = {
  status_name: '',
  warehouse_id: '',
  is_active: true,
};
