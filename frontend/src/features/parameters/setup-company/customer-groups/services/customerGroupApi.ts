import type { CustomerGroup, CustomerGroupFormData } from '../types';
import { CUSTOMER_GROUP_MOCK_DATA } from '../mocks/customerGroup.mocks';

let mockCustomerGroups: CustomerGroup[] = [...CUSTOMER_GROUP_MOCK_DATA];

const getNextId = () => mockCustomerGroups.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const customerGroupApi = {
  getAll: async (): Promise<CustomerGroup[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockCustomerGroups]), 300));
  },

  create: async (payload: CustomerGroupFormData): Promise<CustomerGroup> => {
    const created: CustomerGroup = { id: getNextId(), ...payload };
    mockCustomerGroups = [...mockCustomerGroups, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: CustomerGroupFormData): Promise<CustomerGroup> => {
    mockCustomerGroups = mockCustomerGroups.map((item) =>
      item.id === id ? { id, ...payload } : item
    );

    const updated = mockCustomerGroups.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockCustomerGroups = mockCustomerGroups.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};