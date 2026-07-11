import { createPortal } from "react-dom";
import { LookupModal } from "../../../../stock/components";
import {
  CustomerDetailModal,
  VehicleDetailModal,
  SectionTitle,
} from "@/components";
import { useOgBranch } from "@/regionAPI/og";
import { useCtmPrefix, useCtmCustomers } from "@/regionAPI/ctm";

export const FinanceLookupModals = ({
  modalStates,
  setModalOpen,
  setField,
  bookingLookupData,
  quotationLookupData,
  chassisLookupData,
  licensePlateLookupData,
  paymentMethodLookupData,
  salespersonLookupData,
  salesActivityLookupData,
  referrerLookupData,
  formData,
}: any) => {
  const { data: branches } = useOgBranch();
  const { data: customers } = useCtmCustomers();
  const { data: prefixes } = useCtmPrefix();

  return (
    <>
      <LookupModal
        open={modalStates.branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: "branch_code", label: "รหัสสาขา" },
          { key: "branch_name", label: "ชื่อสาขา" },
        ]}
        data={branches.map((b: any) => ({
          id: b.branch_id,
          branch_code: b.branch_code ?? `BR-${b.branch_id}`,
          branch_name: b.branch_name,
        }))}
        onClose={() => setModalOpen("branchModalOpen", false)}
        onSelect={(row: any) => {
          setField("branch_id", Number(row.id ?? 0));
          setModalOpen("branchModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.bookingModalOpen}
        title="เลือกใบจอง"
        columns={[{ key: "bookingNo", label: "เลขที่ใบจอง" }]}
        data={bookingLookupData}
        onClose={() => setModalOpen("bookingModalOpen", false)}
        onSelect={(row: any) => {
          setField("bookingNo", String(row.bookingNo ?? ""));
          setModalOpen("bookingModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.quotationModalOpen}
        title="เลือกใบเสนอราคา"
        columns={[{ key: "quotationNo", label: "เลขที่ใบเสนอราคา" }]}
        data={quotationLookupData}
        onClose={() => setModalOpen("quotationModalOpen", false)}
        onSelect={(row: any) => {
          setField("quotationNo", String(row.quotationNo ?? ""));
          setModalOpen("quotationModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.customerModalOpen}
        title="เลือกลูกค้า"
        columns={[
          { key: "customer_code", label: "รหัสลูกค้า" },
          { key: "full_name", label: "ชื่อลูกค้า" },
        ]}
        data={customers.map((c) => ({
          ...c,
          full_name:
            `${c.name_prefix || ""}${c.first_name || ""} ${c.last_name || ""}`.trim(),
        }))}
        onClose={() => setModalOpen("customerModalOpen", false)}
        onSelect={(row: any) => {
          setField("customerId", String(row.customer_code ?? ""));
          setField("customerCode", String(row.customer_code ?? ""));
          setField("customerName", String(row.full_name ?? ""));
          setField("prefix", String(row.name_prefix ?? ""));
          setField("firstName", String(row.first_name ?? ""));
          setField("lastName", String(row.last_name ?? ""));
          setModalOpen("customerModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.prefixModalOpen}
        title="เลือกคำนำหน้า"
        columns={[{ key: "prefix_name", label: "คำนำหน้า" }]}
        data={prefixes}
        onClose={() => setModalOpen("prefixModalOpen", false)}
        onSelect={(row: any) => {
          setField("prefix", String(row.prefix_name ?? ""));
          setModalOpen("prefixModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.chassisModalOpen}
        title="เลือกเลขตัวถัง"
        columns={[{ key: "chassisNo", label: "เลขตัวถัง" }]}
        data={chassisLookupData}
        onClose={() => setModalOpen("chassisModalOpen", false)}
        onSelect={(row: any) => {
          // Populate common vehicle fields if available from the selected row
          setField("chassisNo", String(row.chassisNo ?? row.chassis_no ?? ""));
          if (row.brand) setField("brand", String(row.brand));
          if (row.model || row.model_name || row.model_desc)
            setField(
              "model",
              String(row.model ?? row.model_name ?? row.model_desc),
            );
          if (row.engine_no || row.engineNo)
            setField("engineNo", String(row.engine_no ?? row.engineNo));
          if (row.engine_size || row.size || row.displacement)
            setField(
              "engine_size",
              String(row.engine_size ?? row.size ?? row.displacement),
            );
          if (row.reference || row.referenceNo)
            setField(
              "referenceDocumentNo",
              String(row.reference ?? row.referenceNo ?? ""),
            );
          if (row.branch_name || row.branch)
            setField("branch_name", String(row.branch_name ?? row.branch));
          if (row.key_no || row.keyNo)
            setField("keyNo", String(row.key_no ?? row.keyNo));
          if (row.sale_price_vat || row.vehiclePrice || row.sale_price)
            setField(
              "vehiclePrice",
              Number(
                row.sale_price_vat ?? row.vehiclePrice ?? row.sale_price ?? 0,
              ),
            );
          setModalOpen("chassisModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.licensePlateModalOpen}
        title="เลือกทะเบียน"
        columns={[{ key: "licensePlate", label: "ทะเบียน" }]}
        data={licensePlateLookupData}
        onClose={() => setModalOpen("licensePlateModalOpen", false)}
        onSelect={(row: any) => {
          setField("licensePlate", String(row.licensePlate ?? ""));
          setModalOpen("licensePlateModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.paymentMethodModalOpen}
        title="เลือกวิธีการชำระเงิน"
        columns={[{ key: "paymentMethod", label: "วิธีการชำระเงิน" }]}
        data={paymentMethodLookupData}
        onClose={() => setModalOpen("paymentMethodModalOpen", false)}
        onSelect={(row: any) => {
          setField("paymentMethod", String(row.paymentMethod ?? ""));
          setModalOpen("paymentMethodModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.salespersonModalOpen}
        title="เลือกพนักงานขาย"
        columns={[{ key: "salespersonId", label: "รหัสพนักงานขาย" }]}
        data={salespersonLookupData}
        onClose={() => setModalOpen("salespersonModalOpen", false)}
        onSelect={(row: any) => {
          setField("salespersonId", String(row.salespersonId ?? ""));
          setModalOpen("salespersonModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.salesActivityModalOpen}
        title="เลือกกิจกรรมการขาย"
        columns={[{ key: "salesActivity", label: "กิจกรรมการขาย" }]}
        data={salesActivityLookupData}
        onClose={() => setModalOpen("salesActivityModalOpen", false)}
        onSelect={(row: any) => {
          setField("salesActivity", String(row.salesActivity ?? ""));
          setModalOpen("salesActivityModalOpen", false);
        }}
      />
      <LookupModal
        open={modalStates.referrerModalOpen}
        title="เลือกผู้แนะนำการซื้อ"
        columns={[{ key: "referrer", label: "ผู้แนะนำการซื้อ" }]}
        data={referrerLookupData}
        onClose={() => setModalOpen("referrerModalOpen", false)}
        onSelect={(row: any) => {
          setField("referrer", String(row.referrer ?? ""));
          setModalOpen("referrerModalOpen", false);
        }}
      />

      {/* Customer Detail Modal */}
      <CustomerDetailModal
        isOpen={modalStates.customerDetailModalOpen}
        onClose={() => setModalOpen("customerDetailModalOpen", false)}
        formData={formData}
      />

      {/* License / Vehicle Detail Modal */}
      <VehicleDetailModal
        isOpen={modalStates.licenseDetailModalOpen}
        onClose={() => setModalOpen("licenseDetailModalOpen", false)}
        formData={formData}
      />
      {/* Pricing Detail Modal */}
      {modalStates.pricingDetailModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50">
            <div className="bg-white rounded-xl shadow-xl w-[700px] max-w-[95vw] overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <SectionTitle className="text-lg font-bold text-gray-800">
                  ราคาขายไฟแนนซ์
                </SectionTitle>
                <button
                  onClick={() => setModalOpen("pricingDetailModalOpen", false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-right border-collapse">
                  <thead className="bg-primary-50 text-primary-800">
                    <tr>
                      <th className="py-3 px-6 text-left font-semibold border border-primary-200">
                        รายการ
                      </th>
                      <th className="py-3 px-6 font-semibold border border-primary-200">
                        ยอดเงินรวมภาษี
                      </th>
                      <th className="py-3 px-6 font-semibold border border-primary-200">
                        มูลค่าสินค้า
                      </th>
                      <th className="py-3 px-6 font-semibold border border-primary-200">
                        ภาษีมูลค่าเพิ่ม
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        label: "ราคาขาย",
                        value: formData?.netVehiclePrice ?? 0,
                      },
                      { label: "เงินจอง", value: formData?.bookingAmount ?? 0 },
                      {
                        label: "ยอดคงเหลือ",
                        value:
                          (formData?.netVehiclePrice ?? 0) -
                          (formData?.bookingAmount ?? 0),
                      },
                      { label: "เงินดาวน์", value: formData?.downPayment ?? 0 },
                      {
                        label: "ยอดส่งไฟแนนซ์",
                        value:
                          formData?.financeAmount ??
                          (formData?.netVehiclePrice ?? 0) -
                            (formData?.downPayment ?? 0),
                      },
                      {
                        label: "ยอดลดหนี้",
                        value: formData?.creditNoteAmount ?? 0,
                      },
                    ].map((row, i) => {
                      const total = Number(row.value);
                      const beforeVat = total / 1.07;
                      const vat = total - beforeVat;

                      return (
                        <tr key={i} className="hover:bg-gray-50/50">
                          <td className="py-3 px-6 text-left font-medium text-gray-700 bg-gray-50/30 border border-gray-200">
                            {row.label}
                          </td>
                          <td className="py-3 px-6 text-gray-900 border border-gray-200">
                            {total.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="py-3 px-6 text-gray-600 border border-gray-200">
                            {beforeVat.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="py-3 px-6 text-gray-600 border border-gray-200">
                            {vat.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50/50">
                <button
                  onClick={() => setModalOpen("pricingDetailModalOpen", false)}
                  className="px-5 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-medium shadow-sm transition-colors"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
