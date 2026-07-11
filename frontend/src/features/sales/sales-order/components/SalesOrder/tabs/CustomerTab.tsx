import { useMemo } from "react";
import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, Button } from "@/components";
import { LookupField } from "../../../../../stock/components";
import { InputField, LookupInput, SelectField } from "@/components/forms";
import { useVatConfig, useVatTypes } from "@/regionAPI/vat";
import { useSlTypesSell } from "@/regionAPI/sl/sl_types_sell";

type CustomerLookupRow = {
  customerCode: string;
  customerName: string;
  prefix?: string;
  firstName?: string;
  lastName?: string;
};

export const CustomerTab = ({
  formData,
  setField,
  activeBranches,
  setModal,
  hasCustomer,
  customerLookupData,
  setCustomerDetailOpen,
  setChassisDetailOpen,
  navigate,
  accessories: _accessories,
  newAcc: _newAcc,
  setNewAcc: _setNewAcc,
  addAccessory: _addAccessory,
  removeAccessory: _removeAccessory,
  accessoryTotal: _accessoryTotal,
  giftTotal: _giftTotal,
  giftVat: _giftVat,
  nonGiftTotal: _nonGiftTotal,
  paidOnBehalf: _paidOnBehalf,
  totalWithGift: _totalWithGift,
  setPricingDetailOpen: _setPricingDetailOpen,
  paymentItems: _paymentItems,
  setCashPaymentRowIdx: _setCashPaymentRowIdx,
  setCashPaymentOpen: _setCashPaymentOpen,
  onNewCustomerClick,
}: any) => {
  const { data: vatConfigs } = useVatConfig();
  const { data: vatTypes } = useVatTypes();
  const { data: sellTypes } = useSlTypesSell();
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
  const currentVatRate = Number(formData.vatRate ?? 7);
  const selectedVatRate = hasVatRateOptions
    ? activeVatRates.includes(currentVatRate)
      ? currentVatRate
      : activeVatRates[0]
    : undefined;

  const optionValue = (t: { id: number; code?: string }) =>
    t.code?.trim() ? t.code : String(t.id);

  const activeSellTypes = useMemo(
    () => (sellTypes ?? []).filter((t) => t.is_active),
    [sellTypes],
  );
  const hasSellTypeOptions = activeSellTypes.length > 0;
  const currentSaleType = String(formData.saleType ?? "");
  const selectedSaleType = hasSellTypeOptions
    ? activeSellTypes.some((t) => optionValue(t) === currentSaleType)
      ? currentSaleType
      : optionValue(activeSellTypes[0]!)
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

  const customerFullName = hasCustomer
    ? formData.customerName ||
      [formData.prefix, formData.firstName, formData.lastName]
        .filter(Boolean)
        .join(" ")
        .trim()
    : "";

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_260px] gap-6 pb-6 border-b border-gray-200">
      {/* ส่วนที่ 1 — ข้อมูลเอกสาร */}
      <div className="space-y-4 min-w-0 xl:border-r xl:pr-6 xl:border-gray-100">
        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            value={
              activeBranches.find(
                (b: { id: number }) => b.id === formData.branch_id,
              )?.branch_name ?? ""
            }
            placeholder="เลือกสาขา"
            onClick={() => setModal("branch", true)}
          />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField
            value={formData.bookingNo ?? ""}
            placeholder="เลือกใบจอง"
            onClick={() => setModal("booking", true)}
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
              value={formData.creditApprovalNo ?? ""}
              onChange={(e) => setField("creditApprovalNo", e.target.value)}
            />
          </Field>
        </div>
        <Field label="เลขที่ใบเสนอราคา">
          <LookupField
            value={formData.quotationNo ?? ""}
            placeholder="เลือกใบเสนอราคา"
            onClick={() => setModal("quotation", true)}
          />
        </Field>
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
          <div className="flex gap-2 items-stretch w-full">
            <div className="flex-1">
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
              className="self-end h-[42px] px-6 whitespace-nowrap shrink-0"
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
          <Field label="คำนำหน้าชื่อ-นามสกุล">
            <div className="flex gap-2 items-stretch w-full mt-1">
              <div className="flex-1">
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
                className="h-[42px] px-6 whitespace-nowrap shrink-0"
                onClick={() => setCustomerDetailOpen(true)}
              >
                รายละเอียดลูกค้า
              </Button>
            </div>
          </Field>
        </div>

        <Field label="เลขตัวถัง">
          <LookupField
            value={formData.chassisNo ?? ""}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setModal("chassis", true)}
          />
          <LookupField
            value={formData.chassisNo ?? ""}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setModal("chassis", true)}
          />
        </Field>

        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Field label="ทะเบียน">
              <InputField
                hideLabel
                type="text"
                value={
                  (formData as { licensePlate?: string }).licensePlate ?? ""
                }
                disabled
                placeholder="ดึงจากเลขตัวถัง"
              />
            </Field>
          </div>

          <Button
            variant="primary"
            size="sm"
            className="h-[42px] px-6 whitespace-nowrap shrink-0"
            onClick={() => setChassisDetailOpen(true)}
          >
            รายละเอียดตัวถัง
          </Button>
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
                placeholder="ไม่มีข้อมูล"
              />
            )}
          </Field>
          <Field label="รหัสสินค้า">
            <InputField
              hideLabel
              value={formData.productCode ?? ""}
              onChange={(e) => setField("productCode", e.target.value)}
            />
          </Field>
        </div>
      </div>

      {/* ส่วนที่ 3 — ตัวเลือกการขาย */}
      <div className="space-y-4 min-w-0 pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100">
        <Field label="ประเภทการขาย">
          {hasSellTypeOptions ? (
            <div className="flex flex-col gap-3">
              {activeSellTypes.map((t) => {
                const value = optionValue(t);
                return (
                  <label
                    key={t.id}
                    className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium"
                  >
                    <input
                      type="radio"
                      name="saleType"
                      value={value}
                      checked={selectedSaleType === value}
                      onChange={() => setField("saleType", value)}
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
              placeholder="ไม่มีข้อมูล"
            />
          )}
        </Field>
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
              placeholder="ไม่มีข้อมูล"
            />
          )}
        </Field>
        <Field label="วิธีการชำระเงิน">
          <LookupField
            value={formData.paymentMethod ?? ""}
            placeholder="เลือกวิธีการชำระเงิน"
            onClick={() => setModal("paymentMethod", true)}
          />
          <LookupField
            value={formData.paymentMethod ?? ""}
            placeholder="เลือกวิธีการชำระเงิน"
            onClick={() => setModal("paymentMethod", true)}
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
