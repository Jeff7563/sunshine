import type { CustomerGrade, CustomerGradeFormData } from '../types';

export const CUSTOMER_GRADE_MOCK_DATA: CustomerGrade[] = [
  { id: 1, grade: 'A', details: 'ลูกค้าระดับดีเยี่ยม', shouldGrantCredit: true,  remarks: 'ให้เครดิตสูงสุด' },
  { id: 2, grade: 'B', details: 'ลูกค้าระดับดี',        shouldGrantCredit: true,  remarks: 'ให้เครดิตปานกลาง' },
  { id: 3, grade: 'C', details: 'ลูกค้าระดับปกติ',      shouldGrantCredit: true,  remarks: 'ให้เครดิตต่ำ' },
  { id: 4, grade: 'D', details: 'ลูกค้ามีความเสี่ยง',   shouldGrantCredit: false, remarks: 'ไม่ให้เครดิต' },
  { id: 5, grade: 'F', details: 'ลูกค้าแย่มาก',         shouldGrantCredit: false, remarks: 'ติดบัญชีดำ' },
];

export const CUSTOMER_GRADE_INITIAL_FORM: CustomerGradeFormData = {
  grade: '',
  details: '',
  shouldGrantCredit: true,
  remarks: '',
};
