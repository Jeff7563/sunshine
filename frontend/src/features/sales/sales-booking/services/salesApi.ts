// Sales Booking API Service
import { SalesOrderItem, SalesOrderFormData } from '../types';

const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3008';

const getAuthToken = () => {
  return localStorage.getItem('token') || '';
};

export const salesBookingApi = {
  getAll: async (): Promise<SalesOrderItem[]> => {
    const response = await fetch(`${API_URL}/sales/orders`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to fetch sales orders');
    return response.json();
  },

  getById: async (id: number): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to fetch sales order');
    return response.json();
  },

  getByCode: async (code: string): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/code/${code}`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to fetch sales order');
    return response.json();
  },

  create: async (data: SalesOrderFormData): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create sales order');
    return response.json();
  },

  update: async (id: number, data: Partial<SalesOrderFormData>): Promise<SalesOrderItem> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update sales order');
    return response.json();
  },

  delete: async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/sales/orders/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to delete sales order');
  },

  searchStockVehicles: async (searchTerm: string) => {
    const response = await fetch(`${API_URL}/stock/vehicles/available?search=${searchTerm}`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`,
        'Content-Type': 'application/json',
      },
    });
    if (!response.ok) throw new Error('Failed to search vehicles');
    return response.json();
  },
};
