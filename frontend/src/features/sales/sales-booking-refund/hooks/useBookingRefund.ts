import { useState } from 'react';
import { BookingRefund, mockBookingRefunds } from '../mocks/booking-refund.mock';

export const useBookingRefund = () => {
  const [items, setItems] = useState<BookingRefund[]>(mockBookingRefunds);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter(
    (item) =>
      item.refund_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.booking_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addItem = (item: BookingRefund) => {
    setItems((prev) => [item, ...prev]);
  };

  const updateItem = (id: string, updated: Partial<BookingRefund>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updated } : item)));
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return {
    items,
    filteredItems,
    searchTerm,
    setSearchTerm,
    addItem,
    updateItem,
    deleteItem,
  };
};
