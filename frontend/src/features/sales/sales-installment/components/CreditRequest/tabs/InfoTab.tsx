import { FormField as Field, InputField } from "@/components/forms";
import SegmentedControl from "@/components/forms/SegmentedControl";
import { LookupField } from "../../../../../stock/components";
import { readOnlyCls } from "../../../../components/SalesUI";
import DatePicker from "@/components/forms/DatePicker";
import { Button, SectionTitle } from '@/components';

const APPLICATION_TYPE_OPTIONS = [
  { label: "ขายสด (Cash Sale)", value: "cash_sale" },
  { label: "ขายไฟแนนซ์ (Finance Sale)", value: "finance_sale" },
  { label: "ขายเชื่อ (Credit Sale)", value: "credit_sale" },
] as const;

const FINANCE_COMPANY_OPTIONS = [
  { value: "", label: "เลือกบริษัทไฟแนนซ์" },
  { value: "kbank_leasing", label: "KLeasing (กสิกรลีสซิ่ง)" },
  { value: "ktb_leasing", label: "Krungthai Leasing (กรุงไทยลีสซิ่ง)" },
  { value: "scb_leasing", label: "SCB Leasing (ไทยพาณิชย์ลีสซิ่ง)" },
  { value: "ttb_drive", label: "ttb DRIVE (ทีทีบี ไดรฟ์)" },
  { value: "other", label: "อื่นๆ (Other)" },
];

export const InfoTab = ({ formState, setIsNewCustomerModalOpen }: any) => {
  const {
    formData,
    setField,
    setShowBranchLookup,
    setShowCustomerLookup,
    setShowSalespersonLookup,
  } = formState;

  return (
    <div className="space-y-6">
      <div>
        <SectionTitle as="h3" className="text-sm font-bold text-gray-900">
          ข้อมูลใบคำขอสินเชื่อ
        </SectionTitle>
        <p className="text-xs text-gray-500 mt-1">
          รายละเอียดทั่วไปของคำขอสินเชื่อและลูกค้า
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 w-[900px]">
        <Field label="ประเภทใบคำขอ" required className="col-span-8">
          <SegmentedControl
            options={APPLICATION_TYPE_OPTIONS.map((option) => ({
              label: option.label,
              value: option.value,
            }))}
            value={formData.applicationType || "credit_sale"}
            onChange={(value) => {
              setField("applicationType", value as any);
              if (value !== "finance_sale" && formData.financeCompany) {
                setField("financeCompany", "");
              }
            }}
          />
        </Field>

        {formData.applicationType === "finance_sale" && (
          <Field label="บริษัทไฟแนนซ์" required className="col-span-4">
            <select
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-normal text-gray-700 outline-none transition-all focus:border-primary-300 focus:ring-4 focus:ring-primary-500/10"
              value={formData.financeCompany || ""}
              onChange={(e) => setField("financeCompany", e.target.value)}
            >
              {FINANCE_COMPANY_OPTIONS.map((option) => (
                <option
                  key={option.value || "placeholder"}
                  value={option.value}
                >
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 xl:gap-8">
        {/* LEFT COLUMN: Entity Lookups */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสสาขา"
                value={formData.branchCode}
                onClick={() => setShowBranchLookup(true)}
              />
            </div>
            <Field label="ชื่อสาขา" className="col-span-8 lg:col-span-9">
              <input
                className={readOnlyCls}
                value={formData.branchName || ""}
                readOnly
              />
            </Field>
          </div>

          <div className="grid grid-cols-12 gap-5 pt-4 border-t border-slate-100">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสลูกค้า"
                required
                value={formData.customerCode}
                onClick={() => setShowCustomerLookup(true)}
              />
            </div>
            <Field label="ชื่อลูกค้า" className="col-span-5 lg:col-span-6">
              <input
                className={readOnlyCls}
                value={formData.customerName || ""}
                readOnly
              />
            </Field>
            <div className="col-span-3 lg:col-span-3 flex items-end">
              <Button
                variant="primary"
                size="sm"
                fullWidth
                className="h-[46px] rounded-xl shadow-sm"
                onClick={() => setIsNewCustomerModalOpen(true)}
              >
                บันทึกลูกค้าใหม่
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-5 pt-4 border-t border-slate-100">
            <div className="col-span-4 lg:col-span-3">
              <LookupField
                label="รหัสพนักงานขาย"
                required
                value={formData.salespersonId}
                onClick={() => setShowSalespersonLookup(true)}
              />
            </div>
            <Field label="ชื่อพนักงานขาย" className="col-span-8 lg:col-span-9">
              <input
                className={readOnlyCls}
                value={formData.salespersonName || ""}
                readOnly
              />
            </Field>
          </div>
        </div>

        {/* RIGHT COLUMN: Key Dates */}
        <div className="lg:col-span-5 bg-gradient-to-br from-blue-50/40 to-white p-6 rounded-3xl border border-blue-100/60 shadow-sm flex flex-col hover:shadow-md transition-shadow">
          <div className="grid grid-cols-1 gap-5 h-full">
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <Field label="วันที่ขอสินเชื่อ" required>
                  <DatePicker
                    value={formData.requestDate}
                    onChange={(val) => setField("requestDate", val)}
                  />
                </Field>
                <Field label="เลขที่ใบคำขอสินเชื่อ">
                  <InputField
                    hideLabel
                    value={formData.creditRequestNo || ""}
                    onChange={(e) => setField("creditRequestNo", e.target.value)}
                  />
                </Field>
              </div>
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <LookupField
                    label="เลขที่ใบคำขอสินเชื่อ เดิม"
                    value={formData.previousCreditRequestNo}
                    onClick={() => {}}
                  />
                </div>
                {formData.approvalStatus === "R" && (
                  <div className="text-red-500 font-bold text-sm whitespace-nowrap mb-2 px-3 py-1 bg-red-50 rounded-lg">
                    *** R:Reject
                  </div>
                )}
              </div>
            </div>

            <div className="mt-auto pt-6">
              <div className="h-full rounded-2xl border border-white/60 bg-white/60 shadow-sm backdrop-blur-sm p-5 flex gap-6 hover:bg-white/80 transition-colors">
                <div className="flex flex-col items-center shrink-0">
                  <p className="mb-3 text-sm font-bold text-gray-800 whitespace-nowrap">
                    ผลการพิจารณา
                  </p>
                  <div
                    className={`w-16 h-16 flex items-center justify-center text-3xl font-bold text-white shadow-lg rounded-2xl transition-transform hover:scale-105 ${
                      formData.approvalStatus === "W"
                        ? "bg-primary-500 shadow-primary-500/30"
                        : formData.approvalStatus === "P"
                          ? "bg-green-500 shadow-green-500/30"
                          : formData.approvalStatus === "C"
                            ? "bg-blue-500 shadow-blue-500/30"
                            : formData.approvalStatus === "R"
                              ? "bg-red-500 shadow-red-500/30"
                              : formData.approvalStatus === "U"
                                ? "bg-gray-500 shadow-gray-500/30"
                                : formData.approvalStatus === "L"
                                  ? "bg-purple-500 shadow-purple-500/30"
                                  : "bg-gray-300"
                    }`}
                  >
                    {formData.approvalStatus || ""}
                  </div>
                </div>
                <div className="flex-1 flex flex-col justify-between py-1 text-[13px] text-gray-500 font-medium">
                  <div
                    className={
                      formData.approvalStatus === "W"
                        ? "text-primary-600 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "W" ? "bg-primary-500" : "bg-transparent"}`}></span>
                    W: รอพิจารณา
                  </div>
                  <div
                    className={
                      formData.approvalStatus === "P"
                        ? "text-green-600 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "P" ? "bg-green-500" : "bg-transparent"}`}></span>
                    P: อนุมัติผ่าน
                  </div>
                  <div
                    className={
                      formData.approvalStatus === "C"
                        ? "text-blue-600 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "C" ? "bg-blue-500" : "bg-transparent"}`}></span>
                    C: ทำสัญญา
                  </div>
                  <div
                    className={
                      formData.approvalStatus === "R"
                        ? "text-red-600 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "R" ? "bg-red-500" : "bg-transparent"}`}></span>
                    R: Reject
                  </div>
                  <div
                    className={
                      formData.approvalStatus === "U"
                        ? "text-gray-800 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "U" ? "bg-gray-800" : "bg-transparent"}`}></span>
                    U: ยกเลิกคำขอ
                  </div>
                  <div
                    className={
                      formData.approvalStatus === "L"
                        ? "text-purple-600 font-bold text-[14px] flex items-center gap-2"
                        : "flex items-center gap-2"
                    }
                  >
                    <span className={`w-2 h-2 rounded-full ${formData.approvalStatus === "L" ? "bg-purple-500" : "bg-transparent"}`}></span>
                    L: LOCK สินเชื่อ
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
