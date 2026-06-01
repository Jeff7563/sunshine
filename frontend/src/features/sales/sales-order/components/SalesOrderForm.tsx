import React from 'react';
import { TbReceipt2, TbUser, TbActivity, TbShield, TbReportMoney, TbGift, TbCurrencyBaht, TbSearch } from 'react-icons/tb';
import { StickyFormHeader } from '@/components/layout';
import { LineTabs } from '@/components/navigation';
import { InquiryButton } from '@/components/forms';

import { CustomerTab } from './SalesOrder/tabs/CustomerTab';
import { AccessoriesTab } from './SalesOrder/tabs/AccessoriesTab';
import { PricingTab } from './SalesOrder/tabs/PricingTab';
import { ActivitiesTab } from './SalesOrder/tabs/ActivitiesTab';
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

  return (
    <div>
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
          leftActions={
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
                  className="px-4 py-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <TbSearch size={14} />
                  สอบถาม
                </button>
              )}
            />
          }
        />

        <div className="bg-white px-8 border-b border-gray-100 sticky top-[97px] z-20 flex items-center justify-between shrink-0">
          <LineTabs
            tabs={[
              { id: 'customer', label: 'ผู้ซื้อและสินค้า', icon: TbUser },
              { id: 'accessories', label: 'อุปกรณ์ & ของแถม', icon: TbGift, badge: accessories?.length || 0 },
              { id: 'pricing', label: 'ราคาสินค้า', icon: TbCurrencyBaht },
              { id: 'activities', label: 'กิจกรรม', icon: TbActivity },
              { id: 'insurance', label: 'แถม พรบ ประกัน', icon: TbShield },
              { id: 'payment', label: 'สรุปรายการเก็บเงิน', icon: TbReportMoney, badge: paymentItems?.length || 0 },
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as any)}
          />
          <div className="flex items-center pr-4">
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {editingId ? `Edit / ${formData.saleDocumentNo}` : 'New Transaction'}
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-4">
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

          {activeTab === 'activities' && (
            <ActivitiesTab
              formData={formData} setField={setField} setModal={setModal}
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
  );
};

export default SalesOrderForm;
