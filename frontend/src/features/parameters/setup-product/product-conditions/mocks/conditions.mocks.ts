import type { ConditionItem, ConditionFormData } from '../types';

export const CONDITION_MOCK_DATA: ConditionItem[] = [
  { id: 1, condCode: 'CON-001', condName: 'ยานยนต์ใหม่',      note: 'สภาพยานยนต์ใหม่เอี่ยมออกจากโรงงาน', isActive: true  },
  { id: 2, condCode: 'CON-002', condName: 'สภาพดีมาก',        note: 'ใช้งานน้อย สภาพใกล้เคียงใหม่',       isActive: true  },
  { id: 3, condCode: 'CON-003', condName: 'สภาพดี',           note: 'ใช้งานปกติ ไม่มีรอยสำคัญ',           isActive: true  },
  { id: 4, condCode: 'CON-004', condName: 'สภาพพอใช้',        note: 'มีรอยการใช้งานบ้าง ยังใช้งานได้ดี',  isActive: true  },
  { id: 5, condCode: 'CON-005', condName: 'สภาพต้องซ่อมแซม', note: 'ต้องการการซ่อมแซมก่อนใช้งาน',        isActive: false },
];

export const CONDITION_INITIAL_FORM: ConditionFormData = {
  condCode: '',
  condName: '',
  note: '',
  isActive: true,
};
