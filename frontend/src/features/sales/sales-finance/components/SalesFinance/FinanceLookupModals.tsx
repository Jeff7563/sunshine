import React from 'react';
import { LookupModal } from '../../../../stock/components';

export const FinanceLookupModals = ({
  modalStates, setModalOpen, setField,
  branchLookupData, bookingLookupData, quotationLookupData, customerLookupData,
  prefixLookupData, chassisLookupData, licensePlateLookupData, paymentMethodLookupData,
  salespersonLookupData, salesActivityLookupData, referrerLookupData
  , formData
}: any) => {
  return (
    <>
      <LookupModal open={modalStates.branchModalOpen} title="เลือกสาขา" columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]} data={branchLookupData} onClose={() => setModalOpen('branchModalOpen', false)} onSelect={(row: any) => { setField('branch_id', Number(row.id ?? 0)); setModalOpen('branchModalOpen', false); }} />
      <LookupModal open={modalStates.bookingModalOpen} title="เลือกใบจอง" columns={[{ key: 'bookingNo', label: 'เลขที่ใบจอง' }]} data={bookingLookupData} onClose={() => setModalOpen('bookingModalOpen', false)} onSelect={(row: any) => { setField('bookingNo', String(row.bookingNo ?? '')); setModalOpen('bookingModalOpen', false); }} />
      <LookupModal open={modalStates.quotationModalOpen} title="เลือกใบเสนอราคา" columns={[{ key: 'quotationNo', label: 'เลขที่ใบเสนอราคา' }]} data={quotationLookupData} onClose={() => setModalOpen('quotationModalOpen', false)} onSelect={(row: any) => { setField('quotationNo', String(row.quotationNo ?? '')); setModalOpen('quotationModalOpen', false); }} />
      <LookupModal open={modalStates.customerModalOpen} title="เลือกลูกค้า" columns={[{ key: 'customerCode', label: 'รหัสลูกค้า' }, { key: 'customerName', label: 'ชื่อลูกค้า' }]} data={customerLookupData} onClose={() => setModalOpen('customerModalOpen', false)} onSelect={(row: any) => { setField('customerId', String(row.customerCode ?? '')); setField('customerCode', String(row.customerCode ?? '')); setField('customerName', String(row.customerName ?? '')); setModalOpen('customerModalOpen', false); }} />
      <LookupModal open={modalStates.prefixModalOpen} title="เลือกคำนำหน้า" columns={[{ key: 'prefix', label: 'คำนำหน้า' }]} data={prefixLookupData} onClose={() => setModalOpen('prefixModalOpen', false)} onSelect={(row: any) => { setField('prefix', String(row.prefix ?? '')); setModalOpen('prefixModalOpen', false); }} />
      <LookupModal open={modalStates.chassisModalOpen} title="เลือกเลขตัวถัง" columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]} data={chassisLookupData} onClose={() => setModalOpen('chassisModalOpen', false)} onSelect={(row: any) => { setField('chassisNo', String(row.chassisNo ?? '')); setModalOpen('chassisModalOpen', false); }} />
      <LookupModal open={modalStates.licensePlateModalOpen} title="เลือกทะเบียน" columns={[{ key: 'licensePlate', label: 'ทะเบียน' }]} data={licensePlateLookupData} onClose={() => setModalOpen('licensePlateModalOpen', false)} onSelect={(row: any) => { setField('licensePlate', String(row.licensePlate ?? '')); setModalOpen('licensePlateModalOpen', false); }} />
      <LookupModal open={modalStates.paymentMethodModalOpen} title="เลือกวิธีการชำระเงิน" columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]} data={paymentMethodLookupData} onClose={() => setModalOpen('paymentMethodModalOpen', false)} onSelect={(row: any) => { setField('paymentMethod', String(row.paymentMethod ?? '')); setModalOpen('paymentMethodModalOpen', false); }} />
      <LookupModal open={modalStates.salespersonModalOpen} title="เลือกพนักงานขาย" columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]} data={salespersonLookupData} onClose={() => setModalOpen('salespersonModalOpen', false)} onSelect={(row: any) => { setField('salespersonId', String(row.salespersonId ?? '')); setModalOpen('salespersonModalOpen', false); }} />
      <LookupModal open={modalStates.salesActivityModalOpen} title="เลือกกิจกรรมการขาย" columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]} data={salesActivityLookupData} onClose={() => setModalOpen('salesActivityModalOpen', false)} onSelect={(row: any) => { setField('salesActivity', String(row.salesActivity ?? '')); setModalOpen('salesActivityModalOpen', false); }} />
      <LookupModal open={modalStates.referrerModalOpen} title="เลือกผู้แนะนำการซื้อ" columns={[{ key: 'referrer', label: 'ผู้แนะนำการซื้อ' }]} data={referrerLookupData} onClose={() => setModalOpen('referrerModalOpen', false)} onSelect={(row: any) => { setField('referrer', String(row.referrer ?? '')); setModalOpen('referrerModalOpen', false); }} />

      {/* Customer Detail Modal */}
      {modalStates.customerDetailModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-[560px] max-w-[95vw] p-6">
            <h2 className="text-lg font-bold mb-4">ข้อมูลลูกค้า</h2>
            <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
              <div><strong>รหัสลูกค้า:</strong> {formData.customerId || '-'}</div>
              <div><strong>ชื่อ-สกุล:</strong> {`${formData.firstName || ''} ${formData.lastName || ''}`.trim() || '-'}</div>
              <div><strong>บัตรประชาชน:</strong> {formData.idCard || '-'}</div>
              <div><strong>วันเกิด:</strong> {formData.birthDate || '-'}</div>
              <div className="col-span-2"><strong>ที่อยู่:</strong> {formData.address || '-'}</div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setModalOpen('customerDetailModalOpen', false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold">ปิด</button>
            </div>
          </div>
        </div>
      )}

      {/* License / Vehicle Detail Modal */}
      {modalStates.licenseDetailModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-[600px] max-w-[95vw] p-6">
            <h2 className="text-lg font-bold mb-4">รายละเอียดรถ/ทะเบียน</h2>
            <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
              <div><strong>ทะเบียน:</strong> {formData.licensePlate || '-'}</div>
              <div><strong>เลขตัวถัง:</strong> {formData.chassisNo || '-'}</div>
              <div><strong>ยี่ห้อ:</strong> {formData.brand || '-'}</div>
              <div><strong>รุ่น:</strong> {formData.model_desc || formData.model_name || '-'}</div>
              <div><strong>สี:</strong> {formData.color || '-'}</div>
              <div><strong>ขนาด(ซีซี):</strong> {formData.engine_size || '-'}</div>
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => setModalOpen('licenseDetailModalOpen', false)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-semibold">ปิด</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
