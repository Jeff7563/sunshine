// Hook: useCustomer
// คำอธิบาย: จัดการข้อมูลลูกค้า (mocked)
// - ให้รายการลูกค้า, ตัวกรองค้นหา และฟังก์ชัน CRUD ที่ใช้บนหน้า Customer

import { useState, useMemo } from 'react';
import type { CustomerFormData, CustomerItem } from '../type';
import { MOCK_CUSTOMERS as UI_CUSTOMERS } from '@/mocks/partners';

// --- Hook ----------------------------------------------------------------------

export const useCustomer = () => {
  const [items, setItems] = useState<CustomerItem[]>(UI_CUSTOMERS as any);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    return items.filter((item) => {
      const matchSearch =
        item.first_name?.toLowerCase().includes(lower) ||
        item.last_name?.toLowerCase().includes(lower) ||
        item.id_card_no?.toLowerCase().includes(lower) ||
        item.phone?.toLowerCase().includes(lower) ||
        item.customer_code?.toLowerCase().includes(lower);

      return matchSearch;
    });
  }, [items, searchTerm]);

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

  return {
    items,
    filteredItems,
    searchTerm,
    setSearchTerm,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem
  };
};