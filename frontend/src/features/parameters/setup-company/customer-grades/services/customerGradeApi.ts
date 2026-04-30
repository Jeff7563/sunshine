import type { CustomerGrade, CustomerGradeFormData } from '../types';
import { CUSTOMER_GRADE_MOCK_DATA } from '../mocks/customerGrade.mocks';

let mockCustomerGrades: CustomerGrade[] = [...CUSTOMER_GRADE_MOCK_DATA];

const getNextId = () => mockCustomerGrades.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const customerGradeApi = {
  getAll: async (): Promise<CustomerGrade[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...mockCustomerGrades]), 300));
  },

  create: async (payload: CustomerGradeFormData): Promise<CustomerGrade> => {
    const created: CustomerGrade = { id: getNextId(), ...payload };
    mockCustomerGrades = [...mockCustomerGrades, created];
    return new Promise((resolve) => setTimeout(() => resolve(created), 300));
  },

  update: async (id: number, payload: CustomerGradeFormData): Promise<CustomerGrade> => {
    mockCustomerGrades = mockCustomerGrades.map((item) =>
      item.id === id ? { id, ...payload } : item
    );

    const updated = mockCustomerGrades.find((item) => item.id === id)!;
    return new Promise((resolve) => setTimeout(() => resolve(updated), 300));
  },

  delete: async (id: number): Promise<void> => {
    mockCustomerGrades = mockCustomerGrades.filter((item) => item.id !== id);
    return new Promise((resolve) => setTimeout(() => resolve(), 250));
  },
};