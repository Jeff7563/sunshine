import React from 'react';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation';
import { TbUser, TbCar, TbGift, TbReceipt, TbPrinter, TbTool } from 'react-icons/tb';

import { BookerDetailsTab } from './tabs/BookerDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { VehicleDetailsTab } from './tabs/VehicleDetailsTab';
import { ActionSpeedDial } from '@/components';
import ExternalWorkModal from './ExternalWorkModal';

export const SalesBookingForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, setViewMode, handleSubmit, resetForm, editingId, handleNew,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
}: any) => {
  
  const tabs = [
    { key: 'booker_details', icon: <TbUser className="w-4 h-4" />, label: 'รายละเอียดผู้จอง' },
    { key: 'accessories', icon: <TbGift className="w-4 h-4" />, label: 'อุปกรณ์ + ของแถม', count: formData.accessories?.length || 0 },
    { key: 'vehicle_details', icon: <TbCar className="w-4 h-4" />, label: 'รายละเอียดตัวรถ' },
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

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4 relative">
          {activeTab === 'booker_details' && <BookerDetailsTab {...tabProps} />}
          {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
          {activeTab === 'vehicle_details' && <VehicleDetailsTab {...tabProps} />}
        </div>
        
        {/* Floating Action Speed Dial */}
        <ActionSpeedDial 
          actions={['print_booking', 'tax_invoice', 'external_work']}
          onAction={(action: string) => {
            if (action === 'external_work') {
              setModal('external_work', true);
              return;
            }
            console.log('Action selected:', action);
          }}
        />

        <ExternalWorkModal
          open={modals.external_work}
          onClose={() => setModal('external_work', false)}
          newAcc={newAcc}
          setNewAcc={setNewAcc}
          addAccessory={addAccessory}
        />
      </div>
    </div>
  );
};
