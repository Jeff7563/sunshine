import type { GradeItem, GradeFormData } from '../types';

export const GRADE_MOCK_DATA: GradeItem[] = [
  { grade_id: 1, grade_name: 'เกรด A', grade_description: 'พาหนะมีคุณภาพดีเยี่ยม',  isActive: true,  is_active: true  },
  { grade_id: 2, grade_name: 'เกรด B', grade_description: 'พาหนะมีคุณภาพดี',         isActive: true,  is_active: true  },
  { grade_id: 3, grade_name: 'เกรด C', grade_description: 'พาหนะมีคุณภาพปานกลาง',   isActive: true,  is_active: true  },
  { grade_id: 4, grade_name: 'เกรด D', grade_description: 'พาหนะมีคุณภาพน้อย',      isActive: true,  is_active: true  },
  { grade_id: 5, grade_name: 'เกรด E', grade_description: 'พาหนะมีคุณภาพต่ำมาก',   isActive: false, is_active: false },
];

export const GRADE_INITIAL_FORM: GradeFormData = {
  grade_name: '',
  grade_description: '',
  is_active: true,
};
