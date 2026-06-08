import React from 'react';
import { createPortal } from 'react-dom';
import { LookupModal } from '../../../../stock/components';

import { TbUser, TbCar, TbX, TbPhoto, TbReportMoney } from 'react-icons/tb';

const CustomerDetailModal = ({ isOpen, onClose, formData }: any) => {
  if (!isOpen) return null;
  return typeof document !== 'undefined' ? createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[650px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TbUser className="w-6 h-6" />
            ที่อยู่ลูกค้า
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <TbX className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8 space-y-4 bg-gray-50/50">
          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">รหัสลูกค้า</label>
             <div className="flex-1 min-w-0">
               <input type="text" readOnly className="w-2/3 min-w-0 bg-gray-100 border border-gray-200 text-red-600 font-bold px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData.customerId || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">ชื่อ-สกุล</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="w-20 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.prefix || ''} />
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.firstName || ''} />
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.lastName || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">ที่อยู่</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.houseNo || ''} />
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.village || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">ถนน</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.street || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">ตำบล</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.subDistrict || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">อำเภอ</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.districtCode || ''} />
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.district || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">จังหวัด</label>
             <div className="flex-1 flex gap-2 min-w-0">
               <input type="text" readOnly className="w-1/3 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.provinceCode || ''} />
               <input type="text" readOnly className="flex-1 min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.province || ''} />
             </div>
          </div>

          <div className="flex items-center gap-4">
             <label className="w-28 text-sm font-semibold text-gray-700 text-left shrink-0">รหัสไปรษณีย์</label>
             <div className="w-1/3 min-w-0 pr-4">
               <input type="text" readOnly className="w-full min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.zipCode || ''} />
             </div>
             <label className="w-16 text-sm font-semibold text-gray-700 text-left shrink-0">โทรศัพท์</label>
             <div className="flex-1 min-w-0">
               <input type="text" readOnly className="w-full min-w-0 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.customerPhone || ''} />
             </div>
          </div>


        </div>

        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex justify-between items-center rounded-b-2xl">
          <button type="button" className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:shadow-sm font-medium transition-all">
            <TbPhoto className="w-5 h-5 text-gray-500" />
            รูปภาพ
          </button>
          <button onClick={onClose} className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg font-medium transition-all">
            <TbX className="w-5 h-5" />
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  ) : null;
};

const ChassisDetailModal = ({ isOpen, onClose, formData }: any) => {
  if (!isOpen) return null;
  return typeof document !== 'undefined' ? createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[800px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100">
        <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TbCar className="w-6 h-6" />
            รายละเอียดทรัพย์สิน
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <TbX className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-8 bg-gray-50/50">
          <div className="grid grid-cols-2 gap-x-12 gap-y-5">
            {/* Left Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">เลขตัวถัง</label>
                 <input type="text" readOnly className="flex-1 bg-blue-50 border border-blue-200 text-blue-700 font-bold px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData.chassisNo || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">ยี่ห้อ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.brand || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">แบบ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.style || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">ขนาด(ซีซี)</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-blue-600 text-right font-medium" value={formData.cc || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">เลขอ้างอิง</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.referenceNo || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">สาขา</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-blue-600 font-medium" value={formData.branch_id || ''} />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">เลขเครื่องยนต์</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 text-indigo-700 font-medium px-3 py-2 rounded-lg text-sm focus:outline-none" value={formData.engineNo || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">รุ่น</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.model || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">สี</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-indigo-600 font-medium" value={formData.color || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">สถานะ(N,O)</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-indigo-600 font-medium" value={formData.status || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">เลขกุญแจ</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.keyNo || ''} />
              </div>
              <div className="flex items-center gap-4">
                 <label className="w-28 text-sm font-semibold text-gray-700 text-left flex-shrink-0">ราคาขาย</label>
                 <input type="text" readOnly className="flex-1 bg-gray-100 border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none text-gray-600" value={formData.sellingPrice || ''} />
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex justify-end items-center rounded-b-2xl">
          <button onClick={onClose} className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg font-medium transition-all">
            <TbX className="w-5 h-5" />
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  ) : null;
};

const PricingDetailModal = ({ isOpen, onClose, formData }: any) => {
  if (!isOpen) return null;

  const sellingPrice = Number(formData.vehiclePrice) || 0;
  const rows = [
    { label: 'ราคาขายรวมอุปกรณ์', total: sellingPrice, val: sellingPrice, vat: 0 },
    { label: 'ราคาอุปกรณ์เสริม', total: 0, val: 0, vat: 0 },
    { label: 'เงินจอง', total: 0, val: 0, vat: 0 },
    { label: 'ยอดคงเหลือ', total: sellingPrice, val: sellingPrice, vat: 0 },
    { label: 'ยอดลดหนี้', total: 0, val: 0, vat: 0 },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 px-6 py-4 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TbReportMoney className="w-6 h-6" />
            รายละเอียดราคาขายสด
          </h2>
          <button onClick={onClose} className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors">
            <TbX className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto bg-white">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">รายการ</th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">ยอดเงินรวมภาษี</th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">มูลค่าสินค้า</th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap">ภาษีมูลค่าเพิ่ม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-gray-700 whitespace-nowrap border-r border-gray-200">
                    {r.label}
                  </td>
                  <td className="px-6 py-3 border-r border-gray-200">
                    <input type="text" readOnly value={r.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })} className="w-full text-right outline-none bg-transparent font-medium text-gray-900" />
                  </td>
                  <td className="px-6 py-3 border-r border-gray-200">
                    <input type="text" readOnly value={r.val.toLocaleString('th-TH', { minimumFractionDigits: 2 })} className="w-full text-right outline-none bg-transparent font-medium text-gray-900" />
                  </td>
                  <td className="px-6 py-3">
                    <input type="text" readOnly value={r.vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })} className="w-full text-right outline-none bg-transparent text-gray-500" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end items-center shrink-0">
          <button onClick={onClose} className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg font-medium transition-all">
            <TbX className="w-5 h-5" />
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export const OrderLookupModals = ({
  modals, setModal, formData, setField,
  branchLookupData, customerLookupData, bookingLookupData, quotationLookupData,
  chassisLookupData, paymentMethodLookupData, salespersonLookupData,
  salesActivityLookupData, referrerLookupData, prefixLookupData,
  customerDetailOpen, setCustomerDetailOpen,
  chassisDetailOpen, setChassisDetailOpen,
  pricingDetailOpen, setPricingDetailOpen,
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
          formData={formData}
        />
      )}

      {chassisDetailOpen && (
        <ChassisDetailModal
          isOpen={chassisDetailOpen}
          onClose={() => setChassisDetailOpen(false)}
          formData={formData}
        />
      )}

      {pricingDetailOpen && (
        <PricingDetailModal
          isOpen={pricingDetailOpen}
          onClose={() => setPricingDetailOpen(false)}
          formData={formData}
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
