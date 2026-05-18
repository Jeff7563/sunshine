import type { RejectionReasonFormData, RejectionReasonResult } from '../types';
import { MOCK_REJECTION_REASONS } from '../../../../mocks';

const STORAGE_KEY = 'SUNSHINE_REJECTION_REASONS';

const getItems = (): RejectionReasonResult[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_REJECTION_REASONS));
    return MOCK_REJECTION_REASONS as RejectionReasonResult[];
  }
  return JSON.parse(stored);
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
