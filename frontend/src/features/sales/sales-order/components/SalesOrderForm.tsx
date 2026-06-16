import React from 'react';
import { TbReceipt2, TbUser, TbShield, TbReportMoney, TbGift, TbCurrencyBaht } from 'react-icons/tb';
import { StickyFormHeader } from '@/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { InquiryButton } from '@/components/forms';

import { CustomerTab } from './SalesOrder/tabs/CustomerTab';
import { AccessoriesTab } from './SalesOrder/tabs/AccessoriesTab';
import { PricingTab } from './SalesOrder/tabs/PricingTab';
import { InsuranceTab } from './SalesOrder/tabs/InsuranceTab';
import { PaymentTab } from './SalesOrder/tabs/PaymentTab';

export const SalesOrderForm = ({
  formData, setField, accessories,
  editingId, handleNew, handleSave, handleEdit, setViewMode,
  activeTab, setActiveTab, inquiryRows, selectedOrderId,
  activeBranches, setModal, hasCustomer,
  setCustomerDetailOpen, setChassisDetailOpen, navigate,
  newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, giftTotal, giftVat, nonGiftTotal, paidOnBehalf, totalWithGift,
  setPricingDetailOpen, paymentItems, setCashPaymentRowIdx, setCashPaymentOpen
}: any) => {

  const tabs = [
    { id: 'customer', label: 'ผู้ซื้อและสินค้า', icon: TbUser },
    { id: 'accessories', label: 'อุปกรณ์ & ของแถม', icon: TbGift, badge: accessories?.length || 0 },
    { id: 'pricing', label: 'ราคาสินค้า', icon: TbCurrencyBaht },
    { id: 'insurance', label: 'แถม พรบ ประกัน', icon: TbShield },
    { id: 'payment', label: 'สรุปรายการเก็บเงิน', icon: TbReportMoney, badge: paymentItems?.length || 0 }
  ];

  const tools = (
    <div className="flex items-center">
      <InquiryButton
        title="สอบถามใบขายสด (Sales Inquiry)"
        columns={[
          { key: 'saleDocumentNo', label: 'เลขที่เอกสาร', width: '180px' },
          { key: 'contract_date_display', label: 'วันทำสัญญา', width: '140px' },
          { key: 'full_name', label: 'ชื่อลูกค้า' },
          { key: 'productCode', label: 'รหัสสินค้า' },
        ]}
        data={inquiryRows}
        selectedRowId={selectedOrderId}
        selectOnRowClick
        onSelect={(row) => handleEdit(row.id as number)}
        customTrigger={(onClick) => (
          <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            สอบถามใบขายสด
          </button>
        )}
      />
    </div>
  );

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white">
        <StickyFormHeader
          title="บันทึกการขายสด"
          icon={TbReceipt2}
          onBack={() => setViewMode('dashboard')}
          onNew={() => handleNew(false)}
          onSave={handleSave}
          saveLabel="บันทึกการขายสด"
          recorderName={(formData as any).created_by || '-'}
          recordDate={formData.booking_date || '-'}
          docNo={formData.saleDocumentNo || '--'}
          docLabel="Document No."
          isNew={!editingId}
          leftActions={null}
        />

        <LineTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          rightContent={tools}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">
            {activeTab === 'customer' && (
              <CustomerTab
                formData={formData} setField={setField} activeBranches={activeBranches} 
                setModal={setModal} hasCustomer={hasCustomer}
                setCustomerDetailOpen={setCustomerDetailOpen} setChassisDetailOpen={setChassisDetailOpen} 
                navigate={navigate}
              />
            )}

            {activeTab === 'accessories' && (
              <AccessoriesTab
                formData={formData} setField={setField}
                accessories={accessories} newAcc={newAcc} setNewAcc={setNewAcc}
                addAccessory={addAccessory} removeAccessory={removeAccessory}
                accessoryTotal={accessoryTotal} giftTotal={giftTotal} giftVat={giftVat} 
                nonGiftTotal={nonGiftTotal} paidOnBehalf={paidOnBehalf} totalWithGift={totalWithGift}
              />
            )}

            {activeTab === 'pricing' && (
              <PricingTab
                formData={formData} setField={setField} setModal={setModal}
                accessoryTotal={accessoryTotal} setPricingDetailOpen={setPricingDetailOpen}
              />
            )}

            {activeTab === 'insurance' && (
              <InsuranceTab
                formData={formData} setField={setField}
              />
            )}

            {activeTab === 'payment' && (
              <PaymentTab
                formData={formData} setField={setField} 
                paymentItems={paymentItems} setCashPaymentRowIdx={setCashPaymentRowIdx} setCashPaymentOpen={setCashPaymentOpen}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesOrderForm;
