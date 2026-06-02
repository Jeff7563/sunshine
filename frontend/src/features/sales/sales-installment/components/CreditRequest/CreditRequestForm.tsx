import DatePicker from "@/components/forms/DatePicker";
import { useState } from "react";
import { createPortal } from "react-dom";
import { MdCreditScore } from "react-icons/md";
import { FaFloppyDisk } from "react-icons/fa6";
import { StickyFormHeader } from "@/components/layout";
import { LineTabs } from "@/components/navigation";
import { Button } from "@/components";
import { FormField as Field, SegmentedControl } from "@/components/forms";
import { LookupField } from "../../../../stock/components";
import {
  inputCls,
  readOnlyCls,
  Card,
  CardHeader,
} from "../../../components/SalesUI";
import { PriceTab } from "./tabs/PriceTab";
import { GuarantorTab } from "./tabs/GuarantorTab";
import { CreditLookupModals } from "./CreditLookupModals";
import { ModalFrame } from "@/components/ui/Modal";
import CustomerProfilePage from "@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage";

const APPLICATION_TYPE_OPTIONS = [
  { label: "Cash Sale (ขายสด)", value: "cash_sale" },
  { label: "Finance Sale (ขายไฟแนนซ์)", value: "finance_sale" },
  { label: "Credit Sale (ขายเชื่อ)", value: "credit_sale" },
] as const;

const FINANCE_COMPANY_OPTIONS = [
  { code: "AEON", name: "บริษัท อิออน ธนสิน" },
  { code: "KBANK", name: "ธนาคารกสิกรไทย" },
  { code: "SCB", name: "ธนาคารไทยพาณิชย์" },
  { code: "BAY", name: "ธนาคารกรุงศรีอยุธยา" },
  { code: "TTB", name: "ธนาคาร ทีทีบี" },
  { code: "KTC", name: "บัตรกรุงไทย KTC" },
  { code: "OTHER", name: "อื่นๆ" },
];

export const CreditRequestForm = ({ formState, mocks }: any) => {
  const {
    activeTab,
    setActiveTab,
    formData,
    setField,
    setShowBranchLookup,
    setShowCustomerLookup,
    setShowSalespersonLookup,
  } = formState;

  // ── State สำหรับเปิด/ปิด Modal บันทึกลูกค้าใหม่ ──────────────────────
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);

  return (
    <div className="space-y-6">
      <StickyFormHeader
        title="บันทึกใบคำขอสินเชื่อ"
        icon={MdCreditScore}
        onBack={() => globalThis.history.back()}
        docNo={formData.creditRequestNo}
        docLabel="เลขที่ใบคำขอสินเชื่อ"
        recorderName="ผู้ใช้งานปัจจุบัน"
        recordDate={formData.requestDate || "-"}
        extraActions={
          <div className="flex gap-3 items-center w-full justify-between">
            <Button variant="outline" onClick={() => globalThis.history.back()}>
              ยกเลิก
            </Button>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setActiveTab("guarantor")}
              >
                ระบุผู้ค้าประกัน →
              </Button>
              <Button variant="primary" icon={FaFloppyDisk}>
                บันทึกข้อมูล
              </Button>
            </div>
          </div>
        }
      />

      <Card>
        <CardHeader title="ข้อมูลใบคำขอสินเชื่อ" />
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2 xl:gap-8">
          {/* LEFT COLUMN: Entity Lookups */}
          <div className="min-w-0 space-y-4">
            <div className="w-full max-w-full">
              <Field label="ประเภทใบคำขอ" required>
                <SegmentedControl
                  options={APPLICATION_TYPE_OPTIONS.map((option) => ({
                    label: option.label,
                    value: option.value,
                  }))}
                  value={formData.applicationType}
                  onChange={(value) => {
                    setField("applicationType", value);
                    if (value !== "finance_sale" && formData.financeCompany) {
                      setField("financeCompany", "");
                    }
                  }}
                />
              </Field>
            </div>
            
            <div className="grid grid-cols-12 gap-4 mt-6">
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
                  value={formData.branchName}
                  readOnly
                />
              </Field>
            </div>

            <div className="grid grid-cols-12 gap-4">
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
                  value={formData.customerName}
                  readOnly
                />
              </Field>
              <div className="col-span-3 lg:col-span-3 flex items-end">
                {/* เปิด Modal แทนการ navigate ออกจากหน้า */}
                <Button
                  variant="primary"
                  size="sm"
                  fullWidth
                  onClick={() => setIsNewCustomerModalOpen(true)}
                >
                  บันทึกลูกค้าใหม่
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-4 lg:col-span-3">
                <LookupField
                  label="รหัสพนักงานขาย"
                  required
                  value={formData.salespersonId}
                  onClick={() => setShowSalespersonLookup(true)}
                />
              </div>
              <Field
                label="ชื่อพนักงานขาย"
                className="col-span-8 lg:col-span-9"
              >
                <input
                  className={readOnlyCls}
                  value={formData.salespersonName}
                  readOnly
                />
              </Field>
            </div>
          </div>

          <div className="min-w-0 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {formData.applicationType === "finance_sale" && (
                <Field label="บริษัทไฟแนนซ์" required className="md:col-span-2">
                  <select
                    className={inputCls + " bg-white"}
                    value={formData.financeCompany}
                    onChange={(e) => setField("financeCompany", e.target.value)}
                  >
                    <option value="">เลือกบริษัทไฟแนนซ์</option>
                    {FINANCE_COMPANY_OPTIONS.map((company) => (
                      <option key={company.code} value={company.code}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}

              <Field label="วันที่ขอสินเชื่อ" required>
                <DatePicker
                  value={formData.requestDate}
                  onChange={(val) => setField("requestDate", val)}
                />
              </Field>

              <Field label="เลขที่ใบคำขอสินเชื่อ">
                <input
                  className="w-full rounded-xl border border-gray-200 bg-yellow-50 px-4 py-2.5 text-sm font-bold text-gray-800 focus:outline-none"
                  value={formData.creditRequestNo}
                  onChange={(e) => setField("creditRequestNo", e.target.value)}
                />
              </Field>

              <div className="md:col-span-2 flex gap-2 items-end">
                <div className="flex-1">
                  <LookupField
                    label="เลขที่ใบคำขอสินเชื่อ เดิม"
                    value={formData.previousCreditRequestNo}
                    onClick={() => {}}
                  />
                </div>
                {formData.approvalStatus === "R" && (
                  <div className="text-red-500 font-bold text-sm whitespace-nowrap mb-2">
                    *** R:Reject
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 flex gap-6">
              <div className="flex flex-col items-center shrink-0">
                <p className="mb-4 text-sm font-bold text-gray-800 whitespace-nowrap">
                  ผลการพิจารณา
                </p>
                <div
                  className={`w-16 h-16 flex items-center justify-center text-3xl font-bold text-white shadow-inner rounded-xl ${
                    formData.approvalStatus === "W"
                      ? "bg-orange-500"
                      : formData.approvalStatus === "P"
                        ? "bg-green-500"
                        : formData.approvalStatus === "C"
                          ? "bg-blue-500"
                          : formData.approvalStatus === "R"
                            ? "bg-red-500"
                            : formData.approvalStatus === "U"
                              ? "bg-gray-500"
                              : formData.approvalStatus === "L"
                                ? "bg-purple-500"
                                : "bg-gray-300"
                  }`}
                >
                  {formData.approvalStatus || ""}
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-between py-0.5 text-[13px] text-gray-500 font-medium">
                <div
                  className={
                    formData.approvalStatus === "W"
                      ? "text-orange-600 font-bold text-[14px]"
                      : ""
                  }
                >
                  W: รอพิจารณา
                </div>
                <div
                  className={
                    formData.approvalStatus === "P"
                      ? "text-green-600 font-bold text-[14px]"
                      : ""
                  }
                >
                  P: อนุมัติสินเชื่อผ่าน
                </div>
                <div
                  className={
                    formData.approvalStatus === "C"
                      ? "text-blue-600 font-bold text-[14px]"
                      : ""
                  }
                >
                  C: ทำสัญญาแล้ว
                </div>
                <div
                  className={
                    formData.approvalStatus === "R"
                      ? "text-red-600 font-bold text-[14px]"
                      : ""
                  }
                >
                  R: Reject
                </div>
                <div
                  className={
                    formData.approvalStatus === "U"
                      ? "text-gray-800 font-bold text-[14px]"
                      : ""
                  }
                >
                  U: ยกเลิกคำขอ
                </div>
                <div
                  className={
                    formData.approvalStatus === "L"
                      ? "text-purple-600 font-bold text-[14px]"
                      : ""
                  }
                >
                  L: LOCK สินเชื่อ
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs Content ── */}
        <div className="border-t border-gray-100 px-6 pt-4 pb-8">
          <LineTabs
            tabs={[
              { id: "price", label: "รายละเอียดและราคาสินค้า" },
              { id: "guarantor", label: "ผู้ค้ำประกันและหลักทรัพย์" },
            ]}
            activeTab={activeTab}
            onChange={(id) => setActiveTab(id as any)}
          />

          <div className="mt-6">
            {activeTab === "price" && <PriceTab {...formState} {...mocks} />}
            {activeTab === "guarantor" && (
              <GuarantorTab {...formState} {...mocks} />
            )}
          </div>
        </div>
      </Card>

      <CreditLookupModals {...formState} {...mocks} />

      {/* ── Modal: บันทึกลูกค้าใหม่ ────────────────────────────────────────
          ใช้ createPortal เพื่อ render ที่ document.body โดยตรง
          ทำให้ Modal อยู่เหนือ Navigation Bar และทุก Element ในหน้า
      ──────────────────────────────────────────────────────────────────── */}
      {isNewCustomerModalOpen &&
        createPortal(
          <ModalFrame
            title="บันทึกโปรไฟล์ลูกค้าใหม่"
            subtitle="กรอกข้อมูลลูกค้าใหม่ เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับมายังหน้าขอสินเชื่อ"
            maxWidth="full"
            onClose={() => setIsNewCustomerModalOpen(false)}
          >
            <CustomerProfilePage isModal={true} />
          </ModalFrame>,
          document.body, // render ออกไปที่ document.body โดยตรง ไม่ติด z-index {
        )}
    </div>
  );
};
