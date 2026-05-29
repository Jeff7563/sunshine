import React from 'react';
import { LookupModal } from '../../../../stock/components';


const CustomerDetailModal = ({ isOpen, onClose, customerData }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-[500px] max-w-[90vw] p-6">
        <h2 className="text-lg font-bold mb-4">ข้อมูลลูกค้า</h2>
        <div className="space-y-3">
          <p><strong>ชื่อ-สกุล:</strong> {customerData.name}</p>
          <p><strong>เบอร์โทรศัพท์:</strong> {customerData.phone}</p>
          <p><strong>บัตรประชาชน:</strong> {customerData.idCard}</p>
          <p><strong>ที่อยู่:</strong> {customerData.address}</p>
        </div>
        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold">ปิด</button>
        </div>
      </div>
    </div>
  );
};

export const OrderLookupModals = ({
  modals, setModal, formData, setField,
  branchLookupData, customerLookupData, bookingLookupData, quotationLookupData,
  chassisLookupData, paymentMethodLookupData, salespersonLookupData,
  salesActivityLookupData, referrerLookupData, prefixLookupData,
  customerDetailOpen, setCustomerDetailOpen,
  chassisDetailOpen, setChassisDetailOpen,
  cashPaymentOpen, setCashPaymentOpen, cashPaymentRowIdx, paymentItems
}: any) => {

  const close = (key: string) => setModal(key, false);

  return (
    <>
      <LookupModal
        isOpen={modals.branch}
        onClose={() => close('branch')}
        title="เลือกสาขา"
        data={branchLookupData}
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        onSelect={(row) => { setField('branch_id', row.id); close('branch'); }}
      />

      <LookupModal
        isOpen={modals.customer}
        onClose={() => close('customer')}
        title="เลือกลูกค้า"
        data={customerLookupData}
        columns={[{ key: 'customerCode', label: 'รหัสลูกค้า' }, { key: 'customerName', label: 'ชื่อ-สกุลลูกค้า' }]}
        onSelect={(row) => { 
          setField('customerId', row.customerCode);
          setField('firstName', row.customerName);
          close('customer'); 
        }}
      />

      <LookupModal
        isOpen={modals.booking}
        onClose={() => close('booking')}
        title="เลือกใบจอง"
        data={bookingLookupData}
        columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]}
        onSelect={(row) => { setField('bookingNo', row.bookingNo); close('booking'); }}
      />

      <LookupModal
        isOpen={modals.quotation}
        onClose={() => close('quotation')}
        title="เลือกใบเสนอราคา"
        data={quotationLookupData}
        columns={[{ key: 'quotationNo', label: 'เลขที่ใบเสนอราคา' }]}
        onSelect={(row) => { setField('quotationNo', row.quotationNo); close('quotation'); }}
      />

      <LookupModal
        isOpen={modals.chassis}
        onClose={() => close('chassis')}
        title="เลือกเลขตัวถัง"
        data={chassisLookupData}
        columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]}
        onSelect={(row) => { setField('chassisNo', row.chassisNo); close('chassis'); }}
      />

      <LookupModal
        isOpen={modals.paymentMethod}
        onClose={() => close('paymentMethod')}
        title="เลือกวิธีการชำระเงิน"
        data={paymentMethodLookupData}
        columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]}
        onSelect={(row) => { setField('paymentMethod', row.paymentMethod); close('paymentMethod'); }}
      />

      <LookupModal
        isOpen={modals.salesperson}
        onClose={() => close('salesperson')}
        title="เลือกพนักงานขาย"
        data={salespersonLookupData}
        columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]}
        onSelect={(row) => { setField('salespersonId', row.salespersonId); close('salesperson'); }}
      />

      <LookupModal
        isOpen={modals.salesActivity}
        onClose={() => close('salesActivity')}
        title="เลือกกิจกรรมการขาย"
        data={salesActivityLookupData}
        columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]}
        onSelect={(row) => { setField('salesActivity', row.salesActivity); close('salesActivity'); }}
      />

      <LookupModal
        isOpen={modals.referrer}
        onClose={() => close('referrer')}
        title="เลือกผู้แนะนำ"
        data={referrerLookupData}
        columns={[{ key: 'referrer', label: 'ผู้แนะนำ' }]}
        onSelect={(row) => { setField('referrer', row.referrer); close('referrer'); }}
      />

      {customerDetailOpen && (
        <CustomerDetailModal
          isOpen={customerDetailOpen}
          onClose={() => setCustomerDetailOpen(false)}
          customerData={{
            name: formData.firstName,
            phone: formData.customerPhone,
            idCard: formData.customerId,
            address: formData.customerAddress
          }}
        />
      )}

      {/* Basic mock for CashPayment Modal used in PaymentTab */}
      <LookupModal
        isOpen={cashPaymentOpen}
        onClose={() => setCashPaymentOpen(false)}
        title="เลือกประเภทชำระเงิน"
        data={[{ type: 'เงินสด' }, { type: 'เงินโอน' }, { type: 'เช็ค' }]}
        columns={[{ key: 'type', label: 'ประเภทชำระเงิน' }]}
        onSelect={(row) => { 
          if (cashPaymentRowIdx !== null) {
            setField('paymentItems', paymentItems.map((item: any, idx: number) => 
              idx === cashPaymentRowIdx ? { ...item, paidBy: row.type } : item
            ));
          }
          setCashPaymentOpen(false); 
        }}
      />
    </>
  );
};
