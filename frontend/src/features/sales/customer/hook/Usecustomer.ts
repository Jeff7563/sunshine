import { useState } from 'react';
import type { CustomerFormData, CustomerItem } from '../type';

import { MOCK_SALES_CUSTOMERS as MOCK_CUSTOMERS } from '@/mocks';

// ─── Hook ──────────────────────────────────────────────────────────────────────

export const useCustomer = () => {
  const [items, setItems] = useState<CustomerItem[]>(MOCK_CUSTOMERS as any);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addItem = (form: CustomerFormData) => {
    try {
      setLoading(true);
      const newItem: CustomerItem = {
        id: Date.now(),
        ...form,
        status: 'active',
        created_at: new Date().toISOString(),
      };
      setItems((prev) => [newItem, ...prev]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add customer');
    } finally {
      setLoading(false);
    }
  };

  const updateItem = (id: number, form: CustomerFormData) => {
    try {
      setLoading(true);
      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, ...form, status: form.status as 'active' | 'inactive', updated_at: new Date().toISOString() }
            : item,
        ),
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer');
    } finally {
      setLoading(false);
    }
  };

  const deleteItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'inactive' as const } : item)),
    );
  };

  return { items, loading, error, addItem, updateItem, deleteItem };
};