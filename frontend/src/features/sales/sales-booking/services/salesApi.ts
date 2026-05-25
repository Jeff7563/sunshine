// Sales Booking API Service
import { SalesBookingItem as SalesOrderItem, SalesOrderFormData } from '../types';
import { API_URL, getHeaders } from '@/regionAPI/pd';

export const salesBookingApi = {
  getAll: async (): Promise<SalesOrderItem[]> => {
    const response = await fetch(`${API_URL}/sales/orders`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch sales orders');
    return response.json();
  },

  getById: async (id: number): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch sales order');
    return response.json();
  },

  getByCode: async (code: string): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/code/${code}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to fetch sales order');
    return response.json();
  },

  create: async (data: SalesOrderFormData): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create sales order');
    return response.json();
  },

  update: async (id: number, data: Partial<SalesOrderFormData>): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update sales order');
    return response.json();
  },

  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to delete sales order');
  },

  searchStockVehicles: async (searchTerm: string) => {
    const response = await fetch(`${API_URL}/stock/vehicles/available?search=${searchTerm}`, {
      headers: getHeaders(),
    });
    if (!response.ok) throw new Error('Failed to search vehicles');
    return response.json();
  },
};


