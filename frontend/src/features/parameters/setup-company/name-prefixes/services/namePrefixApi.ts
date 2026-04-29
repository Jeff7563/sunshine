import type { NamePrefix, NamePrefixFormData } from '../types';
import { NAME_PREFIX_MOCK_DATA } from '../mocks/namePrefix.mocks';

let mockNamePrefixes: NamePrefix[] = [...NAME_PREFIX_MOCK_DATA];

const getNextId = () => mockNamePrefixes.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const namePrefixApi = {
  getAll: async (): Promise<NamePrefix[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockNamePrefixes]), 300));
  },

  create: async (payload: NamePrefixFormData): Promise<NamePrefix> => {
    const created: NamePrefix = { id: getNextId(), ...payload };
    mockNamePrefixes = [...mockNamePrefixes, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: NamePrefixFormData): Promise<NamePrefix> => {
    mockNamePrefixes = mockNamePrefixes.map((item) => (item.id === id ? { id, ...payload } : item));

    const updated = mockNamePrefixes.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockNamePrefixes = mockNamePrefixes.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};