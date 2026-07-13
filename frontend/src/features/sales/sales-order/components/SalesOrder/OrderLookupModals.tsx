import { createPortal } from "react-dom";
import { LookupModal } from "../../../../stock/components";

import { TbX, TbReportMoney } from "react-icons/tb";
import {
  CustomerDetailModal,
  VehicleDetailModal,
  SectionTitle,
} from "@/components";

const PricingDetailModal = ({ isOpen, onClose, formData }: any) => {
  if (!isOpen) return null;

  const sellingPrice = Number(formData.vehiclePrice) || 0;
  const rows = [
    {
      label: "ราคาขายรวมอุปกรณ์",
      total: sellingPrice,
      val: sellingPrice,
      vat: 0,
    },
    { label: "ราคาอุปกรณ์เสริม", total: 0, val: 0, vat: 0 },
    { label: "เงินจอง", total: 0, val: 0, vat: 0 },
    { label: "ยอดคงเหลือ", total: sellingPrice, val: sellingPrice, vat: 0 },
    { label: "ยอดลดหนี้", total: 0, val: 0, vat: 0 },
  ];

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl w-[680px] max-w-[95vw] overflow-hidden transform transition-all duration-300 scale-100 flex flex-col">
        <div className="bg-gradient-to-r from-blue-500 to-cyan-600 px-6 py-4 flex items-center justify-between shrink-0">
          <SectionTitle className="text-xl font-bold text-white flex items-center gap-2">
            <TbReportMoney className="w-6 h-6" />
            รายละเอียดราคาขายสด
          </SectionTitle>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-full transition-colors"
          >
            <TbX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-white">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">
                  รายการ
                </th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">
                  ยอดเงินรวมภาษี
                </th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap border-r border-gray-200">
                  มูลค่าสินค้า
                </th>
                <th className="px-6 py-4 text-right font-bold text-gray-600 whitespace-nowrap">
                  ภาษีมูลค่าเพิ่ม
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.map((r, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-gray-700 whitespace-nowrap border-r border-gray-200">
                    {r.label}
                  </td>
                  <td className="px-6 py-3 border-r border-gray-200">
                    <input
                      type="text"
                      readOnly
                      value={r.total.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}
                      className="w-full text-right outline-none bg-transparent font-normal text-gray-900"
                    />
                  </td>
                  <td className="px-6 py-3 border-r border-gray-200">
                    <input
                      type="text"
                      readOnly
                      value={r.val.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}
                      className="w-full text-right outline-none bg-transparent font-normal text-gray-900"
                    />
                  </td>
                  <td className="px-6 py-3">
                    <input
                      type="text"
                      readOnly
                      value={r.vat.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}
                      className="w-full text-right outline-none bg-transparent text-gray-500"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-end items-center shrink-0">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-2.5 bg-gray-800 text-white rounded-lg hover:bg-gray-900 shadow-md hover:shadow-lg font-medium transition-all"
          >
            <TbX className="w-5 h-5" />
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export const OrderLookupModals = ({
  modals,
  setModal,
  formData,
  setField,
  branchLookupData,
  customerLookupData,
  bookingLookupData,
  quotationLookupData,
  chassisLookupData,
  paymentMethodLookupData,
  salespersonLookupData,
  salesActivityLookupData,
  referrerLookupData,
  prefixLookupData: _prefixLookupData,
  customerDetailOpen,
  setCustomerDetailOpen,
  chassisDetailOpen,
  setChassisDetailOpen,
  pricingDetailOpen,
  setPricingDetailOpen,
  cashPaymentOpen,
  setCashPaymentOpen,
  cashPaymentRowIdx,
  paymentItems,
}: any) => {
  const close = (key: string) => setModal(key, false);

  return (
    <>
      <LookupModal
        open={modals.branch}
        onClose={() => close("branch")}
        title="เลือกสาขา"
        data={branchLookupData}
        columns={[
          { key: "branch_code", label: "รหัสสาขา" },
          { key: "branch_name", label: "ชื่อสาขา" },
        ]}
        onSelect={(row) => {
          setField("branch_id", row.id);
          close("branch");
        }}
      />

      <LookupModal
        open={modals.customer}
        onClose={() => close("customer")}
        title="เลือกลูกค้า"
        data={customerLookupData ?? []}
        columns={[
          { key: "customerCode", label: "รหัสลูกค้า" },
          { key: "customerName", label: "ชื่อ-สกุลลูกค้า" },
        ]}
        onSelect={(row) => {
          setField("customerId", row.customerCode);
          setField("customer_id", row.customerCode);
          setField("customerName", row.customerName);
          setField("firstName", row.customerName);
          close("customer");
        }}
      />

      <LookupModal
        open={modals.booking}
        onClose={() => close("booking")}
        title="เลือกใบจอง"
        data={bookingLookupData}
        columns={[{ key: "bookingNo", label: "เลขที่ใบจอง" }]}
        onSelect={(row) => {
          setField("bookingNo", row.bookingNo);
          close("booking");
        }}
      />

      <LookupModal
        open={modals.quotation}
        onClose={() => close("quotation")}
        title="เลือกใบเสนอราคา"
        data={quotationLookupData}
        columns={[{ key: "quotationNo", label: "เลขที่ใบเสนอราคา" }]}
        onSelect={(row) => {
          setField("quotationNo", row.quotationNo);
          close("quotation");
        }}
      />

      <LookupModal
        open={modals.chassis}
        onClose={() => close("chassis")}
        title="เลือกเลขตัวถัง"
        data={chassisLookupData}
        columns={[{ key: "chassisNo", label: "เลขตัวถัง" }]}
        onSelect={(row) => {
          setField("chassisNo", row.chassisNo);
          close("chassis");
        }}
      />

      <LookupModal
        open={modals.paymentMethod}
        onClose={() => close("paymentMethod")}
        title="เลือกวิธีการชำระเงิน"
        data={paymentMethodLookupData}
        columns={[{ key: "paymentMethod", label: "วิธีการชำระเงิน" }]}
        onSelect={(row) => {
          setField("paymentMethod", row.paymentMethod);
          close("paymentMethod");
        }}
      />

      <LookupModal
        open={modals.salesperson}
        onClose={() => close("salesperson")}
        title="เลือกพนักงานขาย"
        data={salespersonLookupData}
        columns={[{ key: "salespersonId", label: "รหัสพนักงานขาย" }]}
        onSelect={(row) => {
          setField("salespersonId", row.salespersonId);
          close("salesperson");
        }}
      />

      <LookupModal
        open={modals.salesActivity}
        onClose={() => close("salesActivity")}
        title="เลือกกิจกรรมการขาย"
        data={salesActivityLookupData}
        columns={[{ key: "salesActivity", label: "กิจกรรมการขาย" }]}
        onSelect={(row) => {
          setField("salesActivity", row.salesActivity);
          close("salesActivity");
        }}
      />

      <LookupModal
        open={modals.referrer}
        onClose={() => close("referrer")}
        title="เลือกผู้แนะนำ"
        data={referrerLookupData}
        columns={[{ key: "referrer", label: "ผู้แนะนำ" }]}
        onSelect={(row) => {
          setField("referrer", row.referrer);
          close("referrer");
        }}
      />

      <CustomerDetailModal
        isOpen={customerDetailOpen}
        onClose={() => setCustomerDetailOpen(false)}
        formData={formData}
      />

      <VehicleDetailModal
        isOpen={chassisDetailOpen}
        onClose={() => setChassisDetailOpen(false)}
        formData={formData}
      />

      {pricingDetailOpen && (
        <PricingDetailModal
          isOpen={pricingDetailOpen}
          onClose={() => setPricingDetailOpen(false)}
          formData={formData}
        />
      )}

      <LookupModal
        open={cashPaymentOpen}
        onClose={() => setCashPaymentOpen(false)}
        title="เลือกประเภทชำระเงิน"
        data={[{ type: "เงินสด" }, { type: "เงินโอน" }, { type: "เช็ค" }]}
        columns={[{ key: "type", label: "ประเภทชำระเงิน" }]}
        onSelect={(row) => {
          if (cashPaymentRowIdx !== null) {
            setField(
              "paymentItems",
              paymentItems.map((item: any, idx: number) =>
                idx === cashPaymentRowIdx
                  ? { ...item, paidBy: row.type }
                  : item,
              ),
            );
          }
          setCashPaymentOpen(false);
        }}
      />
    </>
  );
};
