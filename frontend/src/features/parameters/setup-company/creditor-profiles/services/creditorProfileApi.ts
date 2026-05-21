import api from '@/regionAPI/http';
import type { CreditorProfile, CreditorProfileFormData } from '../types';
import { CREDITOR_PROFILE_MOCK_DATA } from '../mocks/creditorProfile.mocks';

let mockCreditorProfiles: CreditorProfile[] = [...CREDITOR_PROFILE_MOCK_DATA];

const getNextId = () =>
  mockCreditorProfiles.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const creditorProfileApi = {
  getAll: async (): Promise<CreditorProfile[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockCreditorProfiles]), 300));
  },

  create: async (payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    const created: CreditorProfile = { id: getNextId(), ...payload };
    mockCreditorProfiles = [...mockCreditorProfiles, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: CreditorProfileFormData): Promise<CreditorProfile> => {
    mockCreditorProfiles = mockCreditorProfiles.map((item) =>
      item.id === id ? { id, ...payload } : item
    );

    const updated = mockCreditorProfiles.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockCreditorProfiles = mockCreditorProfiles.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};

