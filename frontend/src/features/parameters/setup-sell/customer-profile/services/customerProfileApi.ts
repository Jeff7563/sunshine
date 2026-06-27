import { ctmCustomersAPI, createInitialForm, mapRecordToProfileItem } from '@/regionAPI/ctm/ctm_customers';
import type { CustomerProfileForm, CustomerProfileItem } from '../types';

export const customerProfileApi = {
  getInitialForm: (): CustomerProfileForm => createInitialForm(),

  getAll: async (): Promise<CustomerProfileItem[]> => {
    const data = await ctmCustomersAPI.listCustomers();
    return data.map((r) => mapRecordToProfileItem(r as Record<string, unknown>));
  },

  getById: async (id: number): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.getCustomerById(id);
    if (!data) throw new Error('Failed to fetch customer profile');
    return mapRecordToProfileItem(data as Record<string, unknown>);
  },

  getByCustomerCode: async (customerCode: string): Promise<CustomerProfileItem | null> => {
    const data = await ctmCustomersAPI.listCustomers(customerCode);
    return data[0] ? mapRecordToProfileItem(data[0] as Record<string, unknown>) : null;
  },

  create: async (form: CustomerProfileForm): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.createCustomer(form as unknown as Record<string, unknown>);
    return mapRecordToProfileItem(data as Record<string, unknown>);
  },

  update: async (id: number, form: CustomerProfileForm): Promise<CustomerProfileItem> => {
    const data = await ctmCustomersAPI.updateCustomer(id, form as unknown as Record<string, unknown>);
    return mapRecordToProfileItem(data as Record<string, unknown>);
  },

  delete: async (id: number): Promise<void> => {
    await ctmCustomersAPI.deleteCustomer(id);
  },
};

export default customerProfileApi;
