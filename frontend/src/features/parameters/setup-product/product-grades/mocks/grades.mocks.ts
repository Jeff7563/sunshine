import type { GradeItem, GradeFormData } from '../types';

export const GRADE_MOCK_DATA: GradeItem[] = [
  { id: 1, gradeCode: 'GRD-001', gradeName: 'เกรด A', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพดีเยี่ยม',  isActive: true  },
  { id: 2, gradeCode: 'GRD-002', gradeName: 'เกรด B', vehicleDirection: 'outbound', description: 'พาหนะมีคุณภาพดี',         isActive: true  },
  { id: 3, gradeCode: 'GRD-003', gradeName: 'เกรด C', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพปานกลาง',   isActive: true  },
  { id: 4, gradeCode: 'GRD-004', gradeName: 'เกรด D', vehicleDirection: 'outbound', description: 'พาหนะมีคุณภาพน้อย',      isActive: true  },
  { id: 5, gradeCode: 'GRD-005', gradeName: 'เกรด E', vehicleDirection: 'inbound',  description: 'พาหนะมีคุณภาพต่ำมาก',   isActive: false },
];

export const GRADE_INITIAL_FORM: GradeFormData = {
  gradeCode: '',
  gradeName: '',
  vehicleDirection: 'inbound',
  description: '',
  isActive: true,
};
