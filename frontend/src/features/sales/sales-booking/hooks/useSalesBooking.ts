import { useState } from 'react';
import type { SalesBookingFormData, SalesBookingItem } from '../../types';

// ─── Mock seed data ────────────────────────────────────────────────────────────

import { MOCK_SALES_BOOKINGS as MOCK_ITEMS } from '@/mocks';

// ─── Helper ────────────────────────────────────────────────────────────────────

const calcTotals = (form: SalesBookingFormData) => {
  const vehicle_net = form.vehicle_price - form.vehicle_discount;
  const accessory_total = form.accessories.reduce(
    (sum, a) => sum + (a.unit_price * a.quantity - a.discount),
    0,
  );
  return {
    vehicle_net,
    accessory_total,
    grand_total: vehicle_net + accessory_total,
  };
};

// ─── Hook ──────────────────────────────────────────────────────────────────────

export const useSalesBooking = () => {
  const [items, setItems] = useState<SalesBookingItem[]>(MOCK_ITEMS as any);

  const addItem = (form: SalesBookingFormData) => {
    const totals = calcTotals(form);
    const newItem: SalesBookingItem = {
      ...form,
      ...totals,
      id: Date.now(),
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setItems((prev) => [newItem, ...prev]);
  };

  const updateItem = (id: number, form: SalesBookingFormData) => {
    const totals = calcTotals(form);
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, ...form, ...totals, updated_at: new Date().toISOString() }
          : item,
      ),
    );
  };

  const deleteItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'cancelled' as const } : item,
      ),
    );
  };

  const completeItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'completed' as const } : item,
      ),
    );
  };

  return { items, addItem, updateItem, deleteItem, completeItem };
};