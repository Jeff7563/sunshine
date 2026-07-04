import type { RejectionReasonFormData, RejectionReasonResult } from '../types';

const STORAGE_KEY = 'SUNSHINE_REJECTION_REASONS';

const UI_REJECTION_REASONS: RejectionReasonResult[] = [
  {
    id: 1,
    reason_code: 'RJ001',
    name: 'รายการซ้ำ',
    description: 'พบว่ามีการสร้างเอกสารโอนย้ายซ้ำกับรายการเดิม',
    is_active: true,
  },
  {
    id: 2,
    reason_code: 'RJ002',
    name: 'เอกสารไม่ครบ',
    description: 'ข้อมูลเอกสารหรือเอกสารแนบประกอบการโอนย้ายไม่ครบถ้วน',
    is_active: true,
  },
  {
    id: 3,
    reason_code: 'RJ003',
    name: 'ข้อมูลรถไม่ตรง',
    description: 'ข้อมูลรถในเอกสารไม่ตรงกับข้อมูลสต็อกจริง',
    is_active: true,
  },
  {
    id: 4,
    reason_code: 'RJ004',
    name: 'สาขาปลายทางไม่พร้อมรับ',
    description: 'สาขาหรือคลังปลายทางยังไม่พร้อมรับโอนในช่วงเวลานี้',
    is_active: true,
  },
  {
    id: 5,
    reason_code: 'RJ005',
    name: 'รถถูกจองหรือมีภาระรายการอื่น',
    description: 'รถบางคันอยู่ระหว่างจองขาย ซ่อม หรือผูกกับรายการอื่นอยู่',
    is_active: true,
  },
  {
    id: 6,
    reason_code: 'RJ006',
    name: 'ไม่ผ่านการตรวจสอบจากผู้อนุมัติ',
    description: 'ผู้อนุมัติพิจารณาแล้วไม่ผ่านตามเงื่อนไขการโอนย้าย',
    is_active: true,
  },
  {
    id: 7,
    reason_code: 'RJ007',
    name: 'เลือกต้นทางหรือปลายทางผิด',
    description: 'ข้อมูลสาขาต้นทางหรือปลายทางถูกระบุไม่ถูกต้อง',
    is_active: true,
  },
  {
    id: 8,
    reason_code: 'RJ008',
    name: 'รอข้อมูลเพิ่มเติมจากสาขา',
    description: 'ต้องรอข้อมูลเพิ่มเติมหรือการยืนยันจากสาขาที่เกี่ยวข้อง',
    is_active: true,
  },
];

const getItems = (): RejectionReasonResult[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(UI_REJECTION_REASONS));
    return UI_REJECTION_REASONS as RejectionReasonResult[];
  }

  const parsed = JSON.parse(stored) as RejectionReasonResult[];
  if (!Array.isArray(parsed) || parsed.length === 0) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(UI_REJECTION_REASONS));
    return UI_REJECTION_REASONS as RejectionReasonResult[];
  }

  const existingCodes = new Set(parsed.map((item) => item.reason_code));
  const missingSeededItems = UI_REJECTION_REASONS.filter(
    (item) => !existingCodes.has(item.reason_code),
  );

  if (missingSeededItems.length === 0) return parsed;

  const merged = [...parsed, ...missingSeededItems];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  return merged;
};

const saveItems = (items: RejectionReasonResult[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

export const rejectionReasonApi = {
  getAll: async (): Promise<RejectionReasonResult[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    return getItems();
  },

  create: async (data: RejectionReasonFormData): Promise<RejectionReasonResult> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getItems();
    const newId = items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
    const newItem: RejectionReasonResult = {
      id: newId,
      ...data,
      is_active: data.is_active ?? true
    };
    saveItems([...items, newItem]);
    return newItem;
  },

  update: async (id: number, data: RejectionReasonFormData): Promise<RejectionReasonResult> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getItems();
    const index = items.findIndex(i => i.id === id);
    if (index === -1) throw new Error('Reason not found');
    
    const updatedItem: RejectionReasonResult = { ...items[index], ...data, id };
    items[index] = updatedItem;
    saveItems(items);
    return updatedItem;
  },

  delete: async (id: number): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const items = getItems();
    saveItems(items.filter(i => i.id !== id));
  },
};
