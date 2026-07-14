import { useEffect, useMemo } from "react";
import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, Button } from "@/components";
import { LookupField } from "../../../../stock/components";
import { InputField, LookupInput, SelectField } from "@/components/forms";
import { useVatConfig } from "@/regionAPI/vat/vat_config";
import { useVatTypes } from "@/regionAPI/vat/vat_types";
import { useCtmPrefix, type CtmPrefixRecord } from "@/regionAPI/ctm";
import { NumField } from "../../../components";

type CustomerLookupRow = {
  customerCode: string;
  customerName: string;
  prefix?: string;
  firstName?: string;
  lastName?: string;
};

export const CustomerSection = ({
  formData,
  setField,
  setModalOpen,
  activeBranches,
  hasCustomer,
  navigate,
  onNewCustomerClick,
  customerLookupData,
}: any) => {
  const { data: vatConfigs, loading: vatLoading } = useVatConfig();
  const { data: vatTypes, loading: vatTypesLoading } = useVatTypes();
  const { data: prefixes } = useCtmPrefix();

  const optionValue = (t: { id: number; code?: string }) =>
    t.code?.trim() ? t.code : String(t.id);

  const activeVatRates = useMemo(
    () =>
      (vatConfigs ?? [])
        .filter((v) => v.is_active)
        .map((v) => v.rate)
        .sort((a, b) => a - b),
    [vatConfigs],
  );
  const hasVatRateOptions = activeVatRates.length > 0;
  const vatRateOptions = useMemo(
    () =>
      activeVatRates.map((rate) => ({
        value: String(rate),
        label: `${rate}%`,
      })),
    [activeVatRates],
  );
  const currentVatRate = Number(formData.vatRate);
  const selectedVatRate = hasVatRateOptions
    ? activeVatRates.includes(currentVatRate)
      ? currentVatRate
      : activeVatRates[0]
    : undefined;

  const activeVatTypes = useMemo(
    () => (vatTypes ?? []).filter((t) => t.is_active !== false),
    [vatTypes],
  );
  const hasVatTypeOptions = activeVatTypes.length > 0;
  const currentVatType = String(formData.vatType ?? "");
  const selectedVatType = hasVatTypeOptions
    ? activeVatTypes.some((t) => optionValue(t) === currentVatType)
      ? currentVatType
      : optionValue(activeVatTypes[0]!)
    : undefined;

  // Sync อัตราภาษีจาก vat_config API
  useEffect(() => {
    if (!hasVatRateOptions || selectedVatRate === undefined) return;
    if (Number(formData.vatRate) === selectedVatRate) return;
    setField("vatRate", selectedVatRate);
  }, [hasVatRateOptions, selectedVatRate, formData.vatRate, setField]);

  // Sync รูปแบบการป้อนจำนวนเงินจาก vat_types API
  useEffect(() => {
    if (!hasVatTypeOptions || selectedVatType === undefined) return;
    if (String(formData.vatType ?? "") === selectedVatType) return;
    setField("vatType", selectedVatType);
  }, [hasVatTypeOptions, selectedVatType, formData.vatType, setField]);

  const customerId =
    (formData as { customerId?: string; customer_id?: string }).customerId ??
    (formData as { customerId?: string; customer_id?: string }).customer_id ??
    "";

  const handleCustomerSelect = (row: CustomerLookupRow) => {
    setField("customerId", row.customerCode);
    setField("customerCode", row.customerCode);
    setField("customerName", row.customerName ?? "");
    setField("prefix", row.prefix ?? "");
    setField("firstName", row.firstName ?? "");
    setField("lastName", row.lastName ?? "");
  };

  const prefixName = useMemo(() => {
    const raw = String(formData.prefix ?? "").trim();
    if (!raw) return "";
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === raw || p.name === raw || String(p.id) === raw,
    );
    return found?.name ?? raw;
  }, [formData.prefix, prefixes]);

  const customerFullName = hasCustomer
    ? [prefixName, formData.firstName, formData.lastName]
        .map((p) => String(p ?? "").trim())
        .filter(Boolean)
        .join(" ") || String(formData.customerName ?? "").trim()
    : "";

  const branchName =
    activeBranches?.find((b: { id: number }) => b.id === formData.branch_id)
      ?.branch_name ??
    activeBranches?.find((b: { id: number }) => b.id === formData.branch_id)
      ?.og_branch_name ??
    "";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_260px] gap-6 pb-6 mb-6 border-b border-gray-200">
      {/* ส่วนที่ 1 — ข้อมูลเอกสาร */}
      <div className="space-y-4 min-w-0 xl:border-r xl:pr-6 xl:border-gray-100">
        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            value={branchName}
            placeholder="เลือกสาขา"
            onClick={() => setModalOpen("branchModalOpen", true)}
          />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField
            value={formData.bookingNo ?? ""}
            placeholder="เลือกใบจอง"
            onClick={() => setModalOpen("bookingModalOpen", true)}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="เลขที่สัญญา">
            <InputField
              hideLabel
              type="text"
              value={formData.saleDocumentNo ?? ""}
              disabled
              placeholder="18SC-225589896"
            />
          </Field>
          <Field label="เลขที่ใบอนุมัติ">
            <InputField
              hideLabel
              value={formData.approvalNo ?? formData.creditApprovalNo ?? ""}
              onChange={(e) => {
                setField("approvalNo", e.target.value);
                setField("creditApprovalNo", e.target.value);
              }}
            />
          </Field>
        </div>
        <Field label="เลขที่ใบเสนอราคา">
          <LookupField
            value={formData.quotationNo ?? ""}
            placeholder="เลือกใบเสนอราคา"
            onClick={() => setModalOpen("quotationModalOpen", true)}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="เลขที่ใบปล่อยรถ">
            <InputField
              hideLabel
              value={formData.releaseNo ?? ""}
              onChange={(e) => setField("releaseNo", e.target.value)}
            />
          </Field>
          <Field label="วันที่ปล่อยรถ">
            <DatePicker
              value={formData.releaseDate ?? ""}
              onChange={(val) => setField("releaseDate", val)}
            />
          </Field>
        </div>
      </div>

      {/* ส่วนที่ 2 — ลูกค้า + สินค้า */}
      <div className="space-y-4 min-w-0 xl:border-r xl:pr-6 xl:border-gray-100 pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100">
        <Field label="วันทำสัญญา" required>
          <DatePicker
            value={formData.contractDate ?? ""}
            onChange={(val) => setField("contractDate", val)}
          />
        </Field>
        <div className="w-full">
          <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full">
            <div className="flex-1 min-w-0">
              <LookupInput<CustomerLookupRow>
                label="รหัสลูกค้า"
                placeholder="เลือกลูกค้า"
                value={customerId}
                displayValue={customerId}
                onSelect={handleCustomerSelect}
                lookupColumns={[
                  { key: "customerCode", label: "รหัสลูกค้า", width: "30%" },
                  {
                    key: "customerName",
                    label: "ชื่อ-สกุลลูกค้า",
                    width: "70%",
                  },
                ]}
                lookupData={customerLookupData ?? []}
                lookupTitle="เลือกลูกค้า"
                selectOnRowClick
              />
            </div>

            <Button
              variant="primary"
              size="sm"
              className="sm:self-end h-[42px] px-4 sm:px-6 whitespace-nowrap shrink-0 w-full sm:w-auto"
              onClick={
                onNewCustomerClick ||
                (() => navigate("/parameters/setup-sell/customer-profile"))
              }
            >
              บันทึกลูกค้าใหม่
            </Button>
          </div>
        </div>

        <div className="w-full">
          <Field label="ชื่อ-นามสกุล">
            <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full mt-1">
              <div className="flex-1 min-w-0">
                <InputField
                  hideLabel
                  type="text"
                  value={customerFullName}
                  disabled
                  placeholder={hasCustomer ? "" : "เลือกรหัสลูกค้าก่อน"}
                  className="w-full h-full"
                />
              </div>

              <Button
                variant="primary"
                size="sm"
                className="h-[42px] px-4 sm:px-6 whitespace-nowrap shrink-0 w-full sm:w-auto"
                onClick={() => setModalOpen("customerDetailModalOpen", true)}
              >
                รายละเอียดลูกค้า
              </Button>
            </div>
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="อัตราภาษี (%)">
            {hasVatRateOptions ? (
              <SelectField
                hideLabel
                value={String(selectedVatRate)}
                onChange={(e) => setField("vatRate", Number(e.target.value))}
                options={vatRateOptions}
              />
            ) : (
              <InputField
                hideLabel
                disabled
                value=""
                placeholder={vatLoading ? "กำลังโหลด..." : "ไม่มีข้อมูล"}
              />
            )}
          </Field>
          <Field label="รหัสพนักงานขาย">
            <LookupField
              value={formData.salespersonId ?? ""}
              placeholder="เลือกพนักงานขาย"
              onClick={() => setModalOpen("salespersonModalOpen", true)}
            />
          </Field>
        </div>
      </div>

      {/* ส่วนที่ 3 — ตัวเลือกการขาย (เอเย่นต์) */}
      <div className="space-y-4 min-w-0 pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100">
        <Field label="รูปแบบการป้อนจำนวนเงิน">
          {hasVatTypeOptions ? (
            <div className="flex flex-col gap-3">
              {activeVatTypes.map((t) => {
                const value = optionValue(t);
                return (
                  <label
                    key={t.id}
                    className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium"
                  >
                    <input
                      type="radio"
                      name="vatType"
                      value={value}
                      checked={selectedVatType === value}
                      onChange={() => setField("vatType", value)}
                      className="accent-gray-800"
                    />
                    {t.name}
                  </label>
                );
              })}
            </div>
          ) : (
            <InputField
              hideLabel
              disabled
              value=""
              placeholder={vatTypesLoading ? "กำลังโหลด..." : "ไม่มีข้อมูล"}
            />
          )}
        </Field>
        <Field label="วิธีการชำระเงิน">
          <LookupField
            value={formData.paymentMethod ?? ""}
            placeholder="เลือกวิธีการชำระเงิน"
            onClick={() => setModalOpen("paymentMethodModalOpen", true)}
          />
        </Field>
        <Field label="เครดิต (วัน)">
          <NumField
            value={formData.creditTerm ?? 0}
            onChange={(val) => setField("creditTerm", val)}
          />
        </Field>
        <Field label="วันที่ครบกำหนดชำระ">
          <DatePicker
            value={formData.dueDate ?? ""}
            onChange={(val) => setField("dueDate", val)}
          />
        </Field>
        <Field label="ค่านายหน้าขาย">
          <NumField
            value={formData.commission ?? 0}
            onChange={(val) => setField("commission", val)}
          />
        </Field>
        <Field label="ที่อยู่พิมพ์">
          <InputField
            hideLabel
            className="text-center"
            type="text"
            value={formData.printAddress ?? "1"}
            maxLength={1}
            onChange={(e) => setField("printAddress", e.target.value)}
          />
        </Field>
      </div>
    </div>
  );
};
