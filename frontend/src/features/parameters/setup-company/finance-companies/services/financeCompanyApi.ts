import type { FinanceCompany, FinanceCompanyFormData } from '../types';

let financeCompanies: FinanceCompany[] = [];

const getNextId = () =>
  financeCompanies.reduce((max, item) => Math.max(max, item.id), 0) + 1;

const normalizePayload = (payload: FinanceCompanyFormData): FinanceCompanyFormData => ({
  ...payload,
  branch: payload.organizationType === 'branch' ? payload.branch || '' : '',
  fixYears:
    payload.commissionCalculationMethod === 'fix-years'
      ? payload.fixYears
      : undefined,
});

export const financeCompanyApi = {
  getAll: async (): Promise<FinanceCompany[]> => {
    return Promise.resolve([...financeCompanies]);
  },

  create: async (payload: FinanceCompanyFormData): Promise<FinanceCompany> => {
    const created: FinanceCompany = { id: getNextId(), ...normalizePayload(payload) };
    financeCompanies = [...financeCompanies, created];
    return Promise.resolve(created);
  },

  update: async (id: number, payload: FinanceCompanyFormData): Promise<FinanceCompany> => {
    const normalizedPayload = normalizePayload(payload);
    financeCompanies = financeCompanies.map((item) =>
      item.id === id ? { id, ...normalizedPayload } : item
    );

    const updated = financeCompanies.find((item) => item.id === id);
    if (!updated) {
      throw new Error('Finance company not found');
    }

    return Promise.resolve(updated);
  },

  delete: async (id: number): Promise<void> => {
    financeCompanies = financeCompanies.filter((item) => item.id !== id);
    return Promise.resolve();
  },
};