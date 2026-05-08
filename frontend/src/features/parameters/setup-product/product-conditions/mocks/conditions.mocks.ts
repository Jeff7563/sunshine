import type { ConditionItem, ConditionFormData } from '../types';

export const CONDITION_MOCK_DATA: ConditionItem[] = [
  { id: 1, cond_id: 1, cond_name: 'ยานยนต์ใหม่',      isActive: true,  is_active: true  },
  { id: 2, cond_id: 2, cond_name: 'สภาพดีมาก',        isActive: true,  is_active: true  },
  { id: 3, cond_id: 3, cond_name: 'สภาพดี',           isActive: true,  is_active: true  },
  { id: 4, cond_id: 4, cond_name: 'สภาพพอใช้',        isActive: true,  is_active: true  },
  { id: 5, cond_id: 5, cond_name: 'สภาพต้องซ่อมแซม', isActive: false, is_active: false },
];

export const CONDITION_INITIAL_FORM: ConditionFormData = {
  cond_name: '',
  is_active: true,
};
