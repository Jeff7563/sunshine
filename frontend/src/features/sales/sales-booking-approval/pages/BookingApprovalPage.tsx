import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCheck, TbArrowLeft } from 'react-icons/tb';
import { PageTitle } from '@/components/data-display/Typography';
import { BookingApprovalList } from '../components/BookingApprovalList';
import { BookingApprovalForm } from '../components/BookingApprovalForm';
import { mockBookingApprovalItems, BookingApprovalItem } from '../mocks/approval.mock';

const BookingApprovalPage: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [items, setItems] = useState<BookingApprovalItem[]>(mockBookingApprovalItems);
  const [editingItem, setEditingItem] = useState<BookingApprovalItem | null>(null);

  const handleOpenApproval = (id: number) => {
    const item = items.find(i => i.id === id);
    if (item) {
      setEditingItem(item);
      setViewMode('form');
    }
  };

  const handleBackToList = () => {
    setViewMode('list');
    setEditingItem(null);
  };

  const handleSaveApproval = (updatedItem: BookingApprovalItem) => {
    setItems(items.map(i => i.id === updatedItem.id ? updatedItem : i));
    setViewMode('list');
    setEditingItem(null);
  };


  return (
    <div className="bg-gray-50/30 p-8">
      {/* Page Header */}
      <div className="flex items-center gap-3 mb-6">
        <button 
          onClick={() => navigate('/sales/booking')}
          className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors shadow-sm"
        >
          <TbArrowLeft size={20} />
        </button>
        <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm ml-2">
          <TbCheck size={22} />
        </div>
        <div>
          <PageTitle>อนุมัติจองรถ</PageTitle>
        </div>
      </div>

      {viewMode === 'list' ? (
        <BookingApprovalList 
          items={items} 
          onOpenApproval={handleOpenApproval} 
        />
      ) : (
        <div className="bg-white">
          {editingItem && (
            <BookingApprovalForm 
              item={editingItem} 
              onBack={handleBackToList}
              onSave={handleSaveApproval}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default BookingApprovalPage;
