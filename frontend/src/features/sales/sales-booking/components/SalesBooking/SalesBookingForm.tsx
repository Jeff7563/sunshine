import React from 'react';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation';
import { TbUser, TbCar, TbFileText, TbReceipt } from 'react-icons/tb';

import { BookerTab } from './tabs/BookerTab';
import { VehicleTab } from './tabs/VehicleTab';
import { DataCarTab } from './tabs/DataCarTab';

export const SalesBookingForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, setViewMode, handleSubmit, resetForm, editingId, handleNew,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
}: any) => {
  
  const tabs = [
    { key: 'booker', icon: <TbUser className="w-4 h-4" />, label: 'ผู้จอง / ผู้ซื้อ' },
    { key: 'vehicle', icon: <TbCar className="w-4 h-4" />, label: 'ข้อมูลรถที่จอง & ของแถม', count: formData.accessories.length },
    { key: 'datacar', icon: <TbFileText className="w-4 h-4" />, label: 'ข้อมูลรถยนต์ (จัดไฟแนนซ์)' },
  ] as const;

  const tabProps = {
    formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
    modals, setModal, emptyAccessory, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกใบจอง"
          icon={TbReceipt}
          onBack={() => setViewMode('dashboard')}
          onSave={handleSubmit}
          onNew={() => handleNew(true)}
          isNew={!editingId}
          saveLabel="บันทึกใบจอง"
          docNo={formData.booking_code}
          docLabel="BOOKING NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.booking_date}
        />

        <LineTabs
          tabs={tabs.map((t) => ({
            id: t.key,
            label: t.label,
            icon: t.icon.type,
            badge: (() => {
              if ('count' in t) return (t as any).count;
              if ('badge' in t) return (t as any).badge;
              return undefined;
            })(),
          })) as any}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id)}
          rightContent={
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {editingId ? `Edit / ${formData.booking_code}` : 'New Record'}
            </span>
          }
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">
          {activeTab === 'booker' && <BookerTab {...tabProps} />}
          {activeTab === 'vehicle' && <VehicleTab {...tabProps} />}
          {activeTab === 'datacar' && <DataCarTab {...tabProps} />}
        </div>
      </div>
    </div>
  );
};
