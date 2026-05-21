import { useState, useMemo } from 'react';
import type { SalesBookingFormData, SalesBookingItem } from '../../types';
import { MOCK_SALES_BOOKINGS as UI_ITEMS } from '@/mocks/sales';

// --- ui seed data ------------------------------------------------------------


// --- Helper --------------------------------------------------------------------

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

// --- Hook ----------------------------------------------------------------------

export const useSalesBooking = () => {
  const [items, setItems] = useState<SalesBookingItem[]>(UI_ITEMS as any);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    return items.filter((item) => {
      const matchSearch =
        item.booking_code.toLowerCase().includes(lower) ||
        item.first_name.toLowerCase().includes(lower) ||
        item.last_name.toLowerCase().includes(lower) ||
        item.salesperson_code?.toLowerCase().includes(lower) ||
        item.vehicle?.chassis_no?.toLowerCase().includes(lower) ||
        item.sale_code?.toLowerCase().includes(lower);
      
      return matchSearch;
    });
  }, [items, searchTerm]);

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

  return { 
    items, 
    filteredItems, 
    searchTerm, 
    setSearchTerm, 
    addItem, 
    updateItem, 
    deleteItem, 
    completeItem 
  };
};