import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { useBookingRefund } from '../hooks/useBookingRefund';
import { BookingRefundTable } from '../components/BookingRefundTable';
import { BookingRefundForm } from '../components/BookingRefundForm';

export const SalesBookingRefundPage = () => {
  const { items, filteredItems, searchTerm, setSearchTerm, addItem, updateItem, deleteItem } = useBookingRefund();
  
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleNew = () => {
    setEditingId(null);
    setViewMode('form');
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setViewMode('form');
  };

  const handleDelete = (id: string) => {
    Swal.fire({
      title: 'ยืนยันการลบ?',
      text: "คุณต้องการลบรายการนี้ใช่หรือไม่?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'ลบข้อมูล',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        deleteItem(id);
        Swal.fire('ลบแล้ว!', 'ข้อมูลถูกลบเรียบร้อยแล้ว', 'success');
      }
    });
  };

  const handleSave = (data: any) => {
    if (editingId) {
      updateItem(editingId, data);
      Swal.fire('สำเร็จ', 'แก้ไขข้อมูลเรียบร้อยแล้ว', 'success');
    } else {
      addItem({ ...data, id: Date.now().toString() });
      Swal.fire('สำเร็จ', 'บันทึกข้อมูลใหม่เรียบร้อยแล้ว', 'success');
    }
    setViewMode('dashboard');
  };

  const editingItem = items.find(i => i.id === editingId);

  return (
    <div className="relative min-h-0 h-full">
      {viewMode === 'dashboard' ? (
        <BookingRefundTable
          filteredItems={filteredItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          handleNew={handleNew}
          openEdit={handleEdit}
          handleDelete={handleDelete}
        />
      ) : (
        <BookingRefundForm
          item={editingItem}
          onClose={() => setViewMode('dashboard')}
          onSave={handleSave}
        />
      )}
    </div>
  );
};

export default SalesBookingRefundPage;
