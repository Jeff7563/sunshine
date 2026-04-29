import type { StatusItem, StatusFormData } from '../types';

export const STATUS_MOCK_DATA: StatusItem[] = [
  { id: 1, statusCode: 'STS-001', statusName: 'พร้อมจำหน่าย',       note: 'พาหนะพร้อมสำหรับการจำหน่าย', isActive: true  },
  { id: 2, statusCode: 'STS-002', statusName: 'อยู่ระหว่างซ่อมแซม', note: 'พาหนะอยู่ระหว่างการซ่อมแซม', isActive: true  },
  { id: 3, statusCode: 'STS-003', statusName: 'อยู่ระหว่างตรวจสอบ', note: 'พาหนะอยู่ระหว่างการตรวจสอบ', isActive: true  },
  { id: 4, statusCode: 'STS-004', statusName: 'ขายแล้ว',             note: 'พาหนะขายแล้วจำหน่าย',        isActive: true  },
  { id: 5, statusCode: 'STS-005', statusName: 'ตัดออก',              note: 'พาหนะตัดออกจากระบบ',         isActive: false },
];

export const STATUS_INITIAL_FORM: StatusFormData = {
  statusCode: '',
  statusName: '',
  note: '',
  isActive: true,
};
