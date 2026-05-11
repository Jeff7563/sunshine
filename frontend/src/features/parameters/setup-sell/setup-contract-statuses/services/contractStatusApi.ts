import type { ContractStatusFormData, ContractStatusResult } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const contractStatusApi = {
  async getAll(): Promise<ContractStatusResult[]> {
    const response = await fetch(`${API_URL}/setup-sell/contract-statuses`);
    if (!response.ok) throw new Error('Failed to fetch contract statuses');
    return response.json();
  },

  async create(data: ContractStatusFormData): Promise<ContractStatusResult> {
    const response = await fetch(`${API_URL}/setup-sell/contract-statuses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create contract status');
    return response.json();
  },

  async update(id: number, data: ContractStatusFormData): Promise<ContractStatusResult> {
    const response = await fetch(`${API_URL}/setup-sell/contract-statuses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update contract status');
    return response.json();
  },

  async delete(id: number): Promise<void> {
    const response = await fetch(`${API_URL}/setup-sell/contract-statuses/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete contract status');
  },
};
