import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { TbFileInvoice, TbClock, TbTruckLoading, TbCheck, TbArrowLeft } from 'react-icons/tb';
import { PageTitle } from '@/components/data-display/Typography';
import SummaryCard from '@/components/data-display/SummaryCard';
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

  const stats = useMemo(() => {
    return {
      total: items.length,
      pending: items.filter(i => i.approval_status === 'pending').length,
      wait_order: items.filter(i => i.approval_status === 'wait_order').length,
      approved: items.filter(i => i.approval_status === 'approved').length,
    };
  }, [items]);

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50/30 flex flex-col relative overflow-hidden">
      <AnimatePresence mode="wait">
        {viewMode === 'list' ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 p-8 space-y-6"
          >
            {/* Page Header */}
            <div className="flex items-center gap-3">
              <button 
                onClick={() => navigate('/sales/booking')}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-colors shadow-sm"
              >
                <TbArrowLeft size={20} />
              </button>
              <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm ml-2">
                <TbCheck size={22} />
              </div>
              <div>
                <PageTitle>อนุมัติจองรถ</PageTitle>
              </div>
            </div>

            {/* Dashboard Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <SummaryCard
                icon={TbFileInvoice}
                label="ใบจองทั้งหมด"
                value={stats.total}
                unit="รายการ"
                color="gray"
              />
              <SummaryCard
                icon={TbClock}
                label="รออนุมัติ"
                value={stats.pending}
                unit="รายการ"
                color="orange"
              />
              <SummaryCard
                icon={TbTruckLoading}
                label="รอสั่งสินค้า"
                value={stats.wait_order}
                unit="รายการ"
                color="blue"
              />
              <SummaryCard
                icon={TbCheck}
                label="อนุมัติแล้ว"
                value={stats.approved}
                unit="รายการ"
                color="emerald"
              />
            </div>

            <BookingApprovalList 
              items={items} 
              onOpenApproval={handleOpenApproval} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col absolute inset-0 bg-white z-10"
          >
            {editingItem && (
              <BookingApprovalForm 
                item={editingItem} 
                onBack={handleBackToList}
                onSave={handleSaveApproval}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingApprovalPage;
