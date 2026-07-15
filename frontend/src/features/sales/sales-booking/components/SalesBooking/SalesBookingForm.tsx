import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader, SALES_TOOLS_CATALOG } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TbReceipt, TbPrinter, TbTool } from 'react-icons/tb';

import { BookerDetailsTab } from './tabs/BookerDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { VehicleDetailsTab } from './tabs/VehicleDetailsTab';
import ExternalWorkModal from './ExternalWorkModal';

export const SalesBookingForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, handleGoBack, handleSubmit, editingId, handleNew, saveDraft,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  quotations, creditApprovals, salespersonLookupData
}: any) => {
  
  const stepItems = [
    {
      id: 'booker_details',
      title: 'รายละเอียดผู้จอง',
      subtitle: 'ข้อมูลส่วนตัวผู้ทำรายการจอง',
      isActive: activeTab === 'booker_details',
      onClick: () => setActiveTab('booker_details')
    },
    {
      id: 'accessories',
      title: 'อุปกรณ์ + ของแถม',
      subtitle: `${formData.accessories?.length || 0} รายการของแถม`,
      isActive: activeTab === 'accessories',
      onClick: () => setActiveTab('accessories')
    },
    {
      id: 'vehicle_details',
      title: 'รายละเอียดตัวรถ',
      subtitle: 'ข้อมูลรถยนต์ที่ทำการจอง',
      isActive: activeTab === 'vehicle_details',
      onClick: () => setActiveTab('vehicle_details')
    }
  ];

  const tabProps = {
    formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
    modals, setModal, emptyAccessory, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
    quotations, creditApprovals, salespersonLookupData
  };

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกการจอง"
          icon={TbReceipt}
          onBack={handleGoBack}
          onInquiry={handleGoBack}
          onCancel={handleGoBack}
          onNew={() => handleNew(false)}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-sales-booking-save',
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleSubmit,
            onDraft: saveDraft,
            formData,
          }}
          isNew={!editingId}
          saveLabel="บันทึกใบจอง"
          docNo={formData.booking_code || '--'}
          docLabel="BOOKING NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.booking_date || '-'}
          leftActions={null}
          toolsScope="sales-booking"
          toolsFullCatalog={SALES_TOOLS_CATALOG}
          toolsCatalog={[
            {
              id: 'print-booking',
              label: 'พิมพ์ใบจอง',
              icon: TbPrinter,
              onClick: () => window.print(),
            },
            {
              id: 'external-work',
              label: 'งานนอก (External)',
              icon: TbTool,
              onClick: () => setModal({ ...modals, extWork: true }),
            },
          ]}
        />
      }
    >
      {/* Right Column (Main Form) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <LineTabs
              tabs={stepItems.map(s => ({
                id: s.id,
                label: s.title,
                badge: s.id === 'accessories' && formData.accessories?.length > 0 ? formData.accessories.length : undefined
              }))}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'booker_details' && <BookerDetailsTab {...tabProps} />}
          {activeTab === 'accessories' && <AccessoriesTab {...tabProps} />}
          {activeTab === 'vehicle_details' && <VehicleDetailsTab {...tabProps} />}
        </div>
      </div>

      <ExternalWorkModal
        open={modals.external_work}
        onClose={() => setModal('external_work', false)}
        newAcc={newAcc}
        setNewAcc={setNewAcc}
        addAccessory={addAccessory}
      />

    </StepFormLayout>
  );
};
