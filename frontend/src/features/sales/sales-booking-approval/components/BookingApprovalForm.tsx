import { SectionTitle } from '@/components';
import React, { useState } from 'react';
import { TbArrowLeft, TbFileDescription, TbReceipt } from 'react-icons/tb';
import { Button } from '@/components/forms';
import { BookingApprovalItem } from '@/regionAPI/sl/sl_sales_booking_approval/types/approval.types';
import { ApprovalDetailsTab } from './tabs/ApprovalDetailsTab';
import { BookingPaymentTab } from './tabs/BookingPaymentTab';

interface BookingApprovalFormProps {
  item: BookingApprovalItem;
  onBack: () => void;
  onSave: (updatedItem: BookingApprovalItem) => void;
}

type TabId = 'details' | 'payment';

export const BookingApprovalForm: React.FC<BookingApprovalFormProps> = ({ item, onBack, onSave }) => {
  const [activeTab, setActiveTab] = useState<TabId>('details');
  const [formData, setFormData] = useState<BookingApprovalItem>(item);

  const handleUpdateField = (field: keyof BookingApprovalItem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const tabs = [
    { id: 'details', label: 'รายละเอียดการจองและตัวรถ', icon: TbFileDescription },
    { id: 'payment', label: 'บันทึกรับเงินจอง', icon: TbReceipt },
  ] as const;

  return (
    <div className="flex flex-col bg-gray-50/30">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:text-gray-900">
            <TbArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <SectionTitle className="text-xl font-bold text-gray-900">พิจารณาอนุมัติใบจอง {formData.booking_code}</SectionTitle>
            <p className="text-sm text-gray-500">
              วันที่จอง: {formData.booking_date} | สาขา: {formData.branch_id}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={onBack}>ยกเลิก</Button>
          <Button variant="primary" onClick={() => onSave(formData)}>บันทึกการพิจารณา</Button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white border-b border-gray-200 px-6 shrink-0">
        <div className="flex gap-8">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-4 border-b-2 font-medium transition-colors ${
                  isActive 
                    ? 'border-primary-500 text-primary-600' 
                    : 'border-transparent text-gray-500 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary-500' : 'text-gray-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6">
        <div className="w-full space-y-6">
          {activeTab === 'details' && (
            <ApprovalDetailsTab 
              data={formData} 
              onUpdate={handleUpdateField} 
            />
          )}
          {activeTab === 'payment' && (
            <BookingPaymentTab 
              bookingId={formData.id}
              amount={formData.total_booking_amount}
            />
          )}
        </div>
      </div>
    </div>
  );
};
