import React from 'react';
import { StickyFormHeader, StepFormLayout, PageTitle } from '@/components';
import { TbUser, TbCar, TbGift, TbReceipt, TbPrinter, TbTool, TbPlus, TbX } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

import { BookerDetailsTab } from './tabs/BookerDetailsTab';
import { AccessoriesTab } from './tabs/AccessoriesTab';
import { VehicleDetailsTab } from './tabs/VehicleDetailsTab';
import ExternalWorkModal from './ExternalWorkModal';

export const SalesBookingForm = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory,
  activeTab, setActiveTab, handleGoBack, handleSubmit, resetForm, editingId, handleNew,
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

      {/* Temporary Mock Button for Testing */}
      <button 
        type="button"
        onClick={async () => {
          const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');
          showSalesConfirmAlert({
            headerTitle: 'ยืนยันบันทึกใบจอง (Mock Data)',
            headerFields: [
              { label: 'เลขใบจอง / วันที่', value: 'BKN-202606001 (17 มิ.ย. 2026)' },
              { label: 'รหัสสาขาที่รับจอง', value: 'สาขาสำนักงานใหญ่' },
              { label: 'ชื่อลูกค้า', value: 'นายทดสอบ ระบบใหม่' },
              { label: 'เบอร์โทร', value: '081-234-5678' },
              { label: 'ประเภทการขาย', value: 'เงินสด' },
              { label: 'เซลส์', value: 'SALE-001' },
              { label: 'หมายเหตุ', value: 'ลูกค้าต้องการรถด่วน', fullWidth: true }
            ],
            tables: [
              {
                title: 'ข้อมูลรถที่จอง',
                columns: [
                  { header: 'รุ่น', accessor: 'model', align: 'left' },
                  { header: 'สี', accessor: 'color', align: 'left' },
                  { header: 'ราคารถ', accessor: 'price', align: 'right' }
                ],
                data: [{ model: 'HONDA WAVE 110i', color: 'แดง-ดำ', price: '45,000.00' }]
              },
              {
                title: 'ของแถม / อุปกรณ์ตกแต่ง',
                columns: [
                  { header: 'รายการ', accessor: 'name', align: 'left' },
                  { header: 'จำนวน', accessor: 'qty', align: 'center' },
                  { header: 'ราคา', accessor: 'price', align: 'right' }
                ],
                data: [
                  { name: 'หมวกกันน็อคเต็มใบ', qty: 1, price: '800.00' },
                  { name: 'เสื้อแจ็คเก็ต', qty: 1, price: '500.00' }
                ]
              }
            ],
            summaryItems: [
              { label: 'ราคารถสุทธิ:', value: 45000 },
              { label: 'รวมราคาของแถม:', value: 1300 },
              { label: 'ยอดรวมสุทธิ (ราคารถสุทธิ + ของแถมที่ชำระเงิน):', value: 46300, isTotal: true, colorClass: 'text-primary-600' }
            ],
            note: 'ตรวจสอบข้อมูลให้ครบถ้วนก่อนบันทึก'
          });
        }}
        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-emerald-500 hover:bg-emerald-50 transition-all group mt-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
            <TbPlus size={18} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-700 group-hover:text-emerald-700 leading-none">ทดสอบ Popup (Mock)</p>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">ดูหน้าต่างยืนยันข้อมูลจำลอง</p>
          </div>
        </div>
      </button>
    </div>
  );

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกใบจอง"
          icon={TbReceipt}
          onBack={handleGoBack}
          onSave={isTransactionActive || editingId ? handleSubmit : undefined}
          onNew={() => handleNew(false)}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          isNew={!editingId}
          saveLabel="บันทึกใบจอง"
          docNo={formData.booking_code || '--'}
          docLabel="BOOKING NO."
          recorderName={formData.first_name ? `${formData.prefix}${formData.first_name} ${formData.last_name}` : '-'}
          recordDate={formData.booking_date || '-'}
          leftActions={null}
        />
      }
      steps={stepItems}
      tools={tools}
    >
      {/* Right Column (Main Form) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {(!isTransactionActive && !editingId) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer rounded-xl"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มสร้างใบจอง')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'booker_details' ? (
              <><TbUser className="text-primary-500 w-6 h-6" /> <PageTitle>รายละเอียดผู้จอง</PageTitle></>
            ) : activeTab === 'accessories' ? (
              <><TbGift className="text-primary-500 w-6 h-6" /> <PageTitle>อุปกรณ์ + ของแถม</PageTitle></>
            ) : (
              <><TbCar className="text-primary-500 w-6 h-6" /> <PageTitle>รายละเอียดตัวรถ</PageTitle></>
            )}
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.booking_code}` : 'New Record'}
          </span>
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
