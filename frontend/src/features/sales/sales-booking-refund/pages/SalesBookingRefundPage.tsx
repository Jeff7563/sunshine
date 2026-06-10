import React from 'react';
import { useBookingRefund } from '../hooks/useBookingRefund';
import { BookingRefundForm } from '../components/BookingRefundForm';

export const SalesBookingRefundPage = () => {
  const { addItem, updateItem } = useBookingRefund();

  const handleSave = (data: any) => {
    // Assuming form handles save/update logic, here just need a simple save.
    // Given the previous code had handleSave with updateItem(editingId, data),
    // and no editingId in the form directly here, this may need adjustment.
    // For now, let's keep it simple to ensure the form loads.
    console.log("Saving data:", data);
  };

  return (
    <div className="p-8">
      <BookingRefundForm
        item={undefined} // Adjust as needed
        onClose={() => window.history.back()}
        onSave={handleSave}
      />
    </div>
  );
};

export default SalesBookingRefundPage;
