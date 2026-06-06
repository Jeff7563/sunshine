import React from 'react';
import { createPortal } from 'react-dom';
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
      <LookupModal open={modalStates.chassisModalOpen} title="เลือกเลขตัวถัง" columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]} data={chassisLookupData} onClose={() => setModalOpen('chassisModalOpen', false)} onSelect={(row: any) => {
        // Populate common vehicle fields if available from the selected row
        setField('chassisNo', String(row.chassisNo ?? row.chassis_no ?? ''));
        if (row.brand) setField('brand', String(row.brand));
        if (row.model || row.model_name || row.model_desc) setField('model', String(row.model ?? row.model_name ?? row.model_desc));
        if (row.engine_no || row.engineNo) setField('engineNo', String(row.engine_no ?? row.engineNo));
        if (row.engine_size || row.size || row.displacement) setField('engine_size', String(row.engine_size ?? row.size ?? row.displacement));
        if (row.reference || row.referenceNo) setField('referenceDocumentNo', String(row.reference ?? row.referenceNo ?? ''));
        if (row.branch_name || row.branch) setField('branch_name', String(row.branch_name ?? row.branch));
        if (row.key_no || row.keyNo) setField('keyNo', String(row.key_no ?? row.keyNo));
        if (row.sale_price_vat || row.vehiclePrice || row.sale_price) setField('vehiclePrice', Number(row.sale_price_vat ?? row.vehiclePrice ?? row.sale_price ?? 0));
        setModalOpen('chassisModalOpen', false);
      }} />
      <LookupModal open={modalStates.licensePlateModalOpen} title="เลือกทะเบียน" columns={[{ key: 'licensePlate', label: 'ทะเบียน' }]} data={licensePlateLookupData} onClose={() => setModalOpen('licensePlateModalOpen', false)} onSelect={(row: any) => { setField('licensePlate', String(row.licensePlate ?? '')); setModalOpen('licensePlateModalOpen', false); }} />
      <LookupModal open={modalStates.paymentMethodModalOpen} title="เลือกวิธีการชำระเงิน" columns={[{ key: 'paymentMethod', label: 'วิธีการชำระเงิน' }]} data={paymentMethodLookupData} onClose={() => setModalOpen('paymentMethodModalOpen', false)} onSelect={(row: any) => { setField('paymentMethod', String(row.paymentMethod ?? '')); setModalOpen('paymentMethodModalOpen', false); }} />
      <LookupModal open={modalStates.salespersonModalOpen} title="เลือกพนักงานขาย" columns={[{ key: 'salespersonId', label: 'รหัสพนักงานขาย' }]} data={salespersonLookupData} onClose={() => setModalOpen('salespersonModalOpen', false)} onSelect={(row: any) => { setField('salespersonId', String(row.salespersonId ?? '')); setModalOpen('salespersonModalOpen', false); }} />
      <LookupModal open={modalStates.salesActivityModalOpen} title="เลือกกิจกรรมการขาย" columns={[{ key: 'salesActivity', label: 'กิจกรรมการขาย' }]} data={salesActivityLookupData} onClose={() => setModalOpen('salesActivityModalOpen', false)} onSelect={(row: any) => { setField('salesActivity', String(row.salesActivity ?? '')); setModalOpen('salesActivityModalOpen', false); }} />
      <LookupModal open={modalStates.referrerModalOpen} title="เลือกผู้แนะนำการซื้อ" columns={[{ key: 'referrer', label: 'ผู้แนะนำการซื้อ' }]} data={referrerLookupData} onClose={() => setModalOpen('referrerModalOpen', false)} onSelect={(row: any) => { setField('referrer', String(row.referrer ?? '')); setModalOpen('referrerModalOpen', false); }} />

      {/* Customer Detail Modal */}
      {modalStates.customerDetailModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50">
          <div className="bg-[#f8f9fa] rounded-xl shadow-xl w-[700px] max-w-[95vw] overflow-hidden flex flex-col">
            <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"></path><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"></path></svg>
                <h2 className="text-lg font-bold">ที่อยู่ลูกค้า</h2>
              </div>
              <button onClick={() => setModalOpen('customerDetailModalOpen', false)} className="text-white hover:text-gray-200">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M18 6l-12 12"></path><path d="M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-6 bg-white grid grid-cols-[120px_1fr] gap-y-4 gap-x-4 items-center text-sm font-bold text-gray-700">
              <label>รหัสลูกค้า</label>
              <input readOnly value={formData?.customerId || formData?.customerCode || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-full md:w-1/2 outline-none" />
              
              <label>ชื่อ-สกุล</label>
              <div className="grid grid-cols-[100px_1fr_1fr] gap-3">
                <input readOnly value={formData?.prefix || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <input readOnly value={formData?.firstName || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <input readOnly value={formData?.lastName || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
              </div>
              
              <label>ที่อยู่</label>
              <div className="grid grid-cols-2 gap-3">
                <input readOnly value={formData?.address1 || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <input readOnly value={formData?.address2 || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
              </div>

              <label>ถนน</label>
              <input readOnly value={formData?.street || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-full outline-none" />

              <label>ตำบล</label>
              <input readOnly value={formData?.subDistrict || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-full outline-none" />

              <label>อำเภอ</label>
              <div className="grid grid-cols-2 gap-3">
                <input readOnly value={formData?.district || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <input readOnly value="" className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
              </div>

              <label>จังหวัด</label>
              <div className="grid grid-cols-2 gap-3">
                <input readOnly value={formData?.province || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <input readOnly value="" className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
              </div>

              <label>รหัสไปรษณีย์</label>
              <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
                <input readOnly value={formData?.zipCode || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
                <label>โทรศัพท์</label>
                <input readOnly value={formData?.phone || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none" />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-between bg-gray-100/50">
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-bold shadow-sm transition-colors">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="18" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M15 8h.01"></path><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z"></path><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"></path><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"></path></svg>
                รูปภาพ
              </button>
              <button onClick={() => setModalOpen('customerDetailModalOpen', false)} className="flex items-center gap-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold shadow-sm transition-colors">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="18" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M18 6l-12 12"></path><path d="M6 6l12 12"></path></svg>
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* License / Vehicle Detail Modal */}
      {modalStates.licenseDetailModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50">
          <div className="bg-[#f8f9fa] rounded-xl shadow-xl w-[700px] max-w-[95vw] overflow-hidden flex flex-col">
            <div className="bg-[#e85d22] px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"></path><path d="M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"></path><path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5"></path></svg>
                <h2 className="text-lg font-bold">รายละเอียดทรัพย์สิน</h2>
              </div>
              <button onClick={() => setModalOpen('licenseDetailModalOpen', false)} className="text-white hover:text-gray-200">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="20" width="20" xmlns="http://www.w3.org/2000/svg"><path d="M18 6l-12 12"></path><path d="M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="p-6 bg-white grid grid-cols-2 gap-x-8 gap-y-4 text-sm font-bold text-gray-700">
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>เลขตัวถัง</label>
                <input readOnly value={formData?.chassisNo || ''} className="bg-blue-50/50 border border-blue-200 text-blue-900 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>เลขเครื่องยนต์</label>
                <input readOnly value={formData?.engineNo || formData?.engine_no || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>

              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>ยี่ห้อ</label>
                <input readOnly value={formData?.brand || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>รุ่น</label>
                <input readOnly value={formData?.variant || formData?.series || formData?.model || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>

              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>แบบ</label>
                <input readOnly value={formData?.model || formData?.model_desc || formData?.model_name || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>สี</label>
                <input readOnly value={formData?.color || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>

              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>ขนาด(ซีซี)</label>
                <input readOnly value={formData?.engine_size || formData?.size || formData?.displacement || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>สถานะ(N,O)</label>
                <input readOnly value={formData?.vehicle_status || formData?.status || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>

              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>เลขอ้างอิง</label>
                <input readOnly value={formData?.referenceDocumentNo || formData?.saleDocumentNo || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>เลขกุญแจ</label>
                <input readOnly value={formData?.keyNo || formData?.key_no || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>

              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>สาขา</label>
                <input readOnly value={formData?.branch_name || formData?.branchName || ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
              <div className="grid grid-cols-[100px_1fr] items-center gap-3">
                <label>ราคาขาย</label>
                <input readOnly value={formData?.vehiclePrice || formData?.sale_price_vat || formData?.netVehiclePrice ? `฿${Number(formData?.vehiclePrice ?? formData?.sale_price_vat ?? formData?.netVehiclePrice).toLocaleString()}` : ''} className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 outline-none w-full" />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-200 flex justify-end bg-gray-100/50">
              <button onClick={() => setModalOpen('licenseDetailModalOpen', false)} className="flex items-center gap-2 px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold shadow-sm transition-colors">
                <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="18" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M18 6l-12 12"></path><path d="M6 6l12 12"></path></svg>
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
      {/* Pricing Detail Modal */}
      {modalStates.pricingDetailModalOpen && typeof document !== 'undefined' && createPortal(
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-[700px] max-w-[95vw] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-lg font-bold text-gray-800">ราคาขายไฟแนนซ์</h2>
              <button onClick={() => setModalOpen('pricingDetailModalOpen', false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right border-collapse">
                <thead className="bg-orange-50 text-orange-800">
                  <tr>
                    <th className="py-3 px-6 text-left font-semibold border border-orange-200">รายการ</th>
                    <th className="py-3 px-6 font-semibold border border-orange-200">ยอดเงินรวมภาษี</th>
                    <th className="py-3 px-6 font-semibold border border-orange-200">มูลค่าสินค้า</th>
                    <th className="py-3 px-6 font-semibold border border-orange-200">ภาษีมูลค่าเพิ่ม</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'ราคาขาย', value: formData?.netVehiclePrice ?? 0 },
                    { label: 'เงินจอง', value: formData?.bookingAmount ?? 0 },
                    { label: 'ยอดคงเหลือ', value: (formData?.netVehiclePrice ?? 0) - (formData?.bookingAmount ?? 0) },
                    { label: 'เงินดาวน์', value: formData?.downPayment ?? 0 },
                    { label: 'ยอดส่งไฟแนนซ์', value: formData?.financeAmount ?? ((formData?.netVehiclePrice ?? 0) - (formData?.downPayment ?? 0)) },
                    { label: 'ยอดลดหนี้', value: formData?.creditNoteAmount ?? 0 }
                  ].map((row, i) => {
                    const total = Number(row.value);
                    const beforeVat = total / 1.07;
                    const vat = total - beforeVat;
                    
                    return (
                      <tr key={i} className="hover:bg-gray-50/50">
                        <td className="py-3 px-6 text-left font-medium text-gray-700 bg-gray-50/30 border border-gray-200">{row.label}</td>
                        <td className="py-3 px-6 text-gray-900 border border-gray-200">{total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                        <td className="py-3 px-6 text-gray-600 border border-gray-200">{beforeVat.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                        <td className="py-3 px-6 text-gray-600 border border-gray-200">{vat.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50/50">
              <button onClick={() => setModalOpen('pricingDetailModalOpen', false)} className="px-5 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium shadow-sm transition-colors">
                ปิด
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
