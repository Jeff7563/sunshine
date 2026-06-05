import { useState } from 'react';
import { BookingRefund, mockBookingRefunds, RefundStatus } from '../../sales-booking-refund/mocks/booking-refund.mock';

export const useBookingRefundApproval = () => {
  const [items, setItems] = useState<BookingRefund[]>(mockBookingRefunds);
  const [searchTerm, setSearchTerm] = useState('');

  // Approval screen only sees pending items usually, but we can filter by status
  const [statusFilter, setStatusFilter] = useState<RefundStatus | 'all'>('pending');

  const filteredItems = items.filter((item) => {
    const matchSearch = 
      item.refund_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.booking_code.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    
    return matchSearch && matchStatus;
  });

  const updateStatus = (id: string, status: RefundStatus) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
  };

  return {
    items,
    filteredItems,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    updateStatus,
  };
};
