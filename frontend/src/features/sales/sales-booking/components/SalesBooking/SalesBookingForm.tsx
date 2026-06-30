import { StepFormLayout, PageTitle, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TbUser, TbCar, TbGift, TbReceipt, TbPrinter, TbTool, TbPlus, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import NotifySave from '@/components/notifysave/NotifySave';

import { BookerDetailsTab } from './tabs/BookerDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { VehicleDetailsTab } from './tabs/VehicleDetailsTab';
import ExternalWorkModal from './ExternalWorkModal';

export const SalesBookingForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, handleGoBack, handleSubmit, editingId, handleNew,
  giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift, isTransactionActive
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
    modals, setModal, emptyAccessory, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift
  };

  const tools = (
    <div className="flex flex-col gap-3">
      <button 
        type="button"
        onClick={() => {
          window.print();
        }}
        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <TbPrinter size={18} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-700 group-hover:text-blue-700 leading-none">พิมพ์ใบจอง</p>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">พิมพ์เอกสารใบรับจอง</p>
          </div>
        </div>
      </button>

      <button 
        type="button"
        onClick={() => setModal('external_work', true)}
        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-amber-500 hover:bg-amber-50 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
            <TbTool size={18} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-700 group-hover:text-amber-700 leading-none">งานนอก (External)</p>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">เพิ่มงานอุปกรณ์ของแถมนอก</p>
          </div>
        </div>
      </button>
    </div>
  );

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกใบจอง"
          icon={TbReceipt}
          onBack={handleGoBack}
          onInquiry={handleGoBack}
          onCancel={handleGoBack}
          onNew={() => handleNew(false)}
          newLabel="เพิ่มรายการใหม่"
          onSave={() => {
            const btn = document.getElementById('btn-sales-booking-save');
            if (btn) btn.click();
          }}
          isNew={!editingId}
          saveLabel="บันทึกใบจอง"
          docNo={formData.booking_code || '--'}
          docLabel="BOOKING NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.booking_date || '-'}
          leftActions={null}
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
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <Button
              variant="outline"
              icon={TbPrinter}
              onClick={() => window.print()}
              className="h-8 text-xs px-3 font-semibold shadow-sm"
            >
              พิมพ์ใบจอง
            </Button>
            <Button
              variant="outline"
              icon={TbTool}
              onClick={() => setModal({ ...modals, extWork: true })}
              className="h-8 text-xs px-3 font-semibold shadow-sm"
            >
              งานนอก (External)
            </Button>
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

      <NotifySave 
        hideButtons={true} 
        triggerId="btn-sales-booking-save" 
        editingId={editingId} 
        onCancel={handleGoBack} 
        onSubmit={handleSubmit} 
        formData={formData} 
      />
    </StepFormLayout>
  );
};
