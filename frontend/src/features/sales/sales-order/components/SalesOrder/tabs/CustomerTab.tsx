import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field } from "@/components";
import { LookupField } from "../../../../../stock/components";
import { InputField } from "@/components/forms";
import { TbUser, TbCar } from "react-icons/tb";

export const CustomerTab = ({
  formData,
  setField,
  activeBranches,
  setModal,
  hasCustomer,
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
  const customerCode = (formData as any).customerId ?? (formData as any).customer_id ?? '';
  const customerName =
    (formData as any).customerName ??
    `${formData.firstName ?? ''} ${formData.lastName ?? ''}`.trim();

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      {/* Col 1: ข้อมูลเอกสาร */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">
          ข้อมูลเอกสาร
        </h4>

        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            value={
              activeBranches.find((b: any) => b.id === formData.branch_id)
                ?.branch_name ?? ""
            }
            placeholder="เลือกสาขา"
            onClick={() => setModal("branch", true)}
          />
        </Field>
        <Field label="วันทำสัญญา" required>
          <DatePicker
            value={formData.contractDate ?? ""}
            onChange={(val) => setField("contractDate", val)}
          />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField
            value={formData.bookingNo ?? ""}
            placeholder="เลือกใบจอง"
            onClick={() => setModal("booking", true)}
          />
        </Field>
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
        <Field label="เลขที่ใบเสนอราคา">
          <LookupField
            value={formData.quotationNo ?? ""}
            placeholder="เลือกใบเสนอราคา"
            onClick={() => setModal("quotation", true)}
          />
        </Field>
      </div>

      {/* Col 2: ข้อมูลลูกค้า */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">
          ข้อมูลลูกค้า
        </h4>

        <Field
          label="รหัสลูกค้า"
          labelRight={
            <button
              type="button"
              onClick={
                onNewCustomerClick ||
                (() => navigate("/parameters/setup-sell/customer-profile"))
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-green-200 bg-green-50 text-green-600 text-[10px] font-semibold hover:bg-green-100 transition-colors"
            >
              <TbUser className="w-3 h-3" />
              จัดการข้อมูลลูกค้า
            </button>
          }
        >
<<<<<<< HEAD
          <div className="flex gap-2">
            <div className="w-2/5">
              <LookupField
                value={customerCode}
                placeholder="รหัสลูกค้า"
                onClick={() => setModal('customer', true)}
              />
            </div>
            <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
              {customerName || '—'}
            </div>
          </div>
=======
          <LookupField
            value={
              (formData as any).customerId ??
              (formData as any).customer_id ??
              ""
            }
            placeholder="เลือกลูกค้า"
            onClick={() => setModal("customer", true)}
          />
>>>>>>> 5250d6c0ec7f57dc6a09f316285508c2bea5daa0
        </Field>
        <div className="flex items-center gap-2">
          <Field label="คำนำหน้า">
            <InputField
              hideLabel
              type="text"
              value={formData.prefix ?? ""}
              disabled
              placeholder={hasCustomer ? "" : "เลือกรหัสลูกค้าก่อน"}
            />
          </Field>
          <Field label="ชื่อจริง" required>
            <InputField
              hideLabel
              type="text"
              disabled
              placeholder={hasCustomer ? "" : "เลือกรหัสลูกค้าก่อน"}
              value={hasCustomer ? (formData.firstName ?? "") : ""}
            />
          </Field>
          <Field label="นามสกุล" required>
            <InputField
              hideLabel
              type="text"
              disabled
              placeholder={hasCustomer ? "" : "เลือกรหัสลูกค้าก่อน"}
              value={hasCustomer ? (formData.lastName ?? "") : ""}
            />
          </Field>
        </div>
        <button
          type="button"
          onClick={() => setCustomerDetailOpen(true)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-indigo-200 bg-indigo-50 text-indigo-600 text-[10px] font-semibold hover:bg-indigo-100 transition-colors"
        >
          <TbUser className="w-3 h-3" />
          รายละเอียดลูกค้า
        </button>
      </div>

      {/* Col 3: ข้อมูลสินค้า + ตัวเลือกการขาย */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">
          ข้อมูลสินค้า
        </h4>

        <Field label="เลขตัวถัง">
          <LookupField
            value={formData.chassisNo ?? ""}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setModal("chassis", true)}
          />
        </Field>
        <Field
          label="ทะเบียน"
          labelRight={
            <button
              type="button"
              onClick={() => setChassisDetailOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-primary-200 bg-primary-50 text-primary-600 text-[10px] font-semibold hover:bg-primary-100 transition-colors"
            >
              <TbCar className="w-3 h-3" />
              รายละเอียดตัวถัง
            </button>
          }
        >
          <InputField
            hideLabel
            type="text"
            value={(formData as any).licensePlate ?? ""}
            disabled
            placeholder="ดึงจากเลขตัวถัง"
          />
        </Field>
        <Field label="อัตราภาษี (%)">
          <InputField
            hideLabel
            type="text"
            value={formData.vatRate ?? 7}
            onChange={(e) =>
              setField(
                "vatRate",
                Number(String(e.target.value).replace(/[^0-9.]/g, "")),
              )
            }
          />
        </Field>
        <Field label="รหัสสินค้า">
          <InputField
            hideLabel
            value={formData.productCode ?? ""}
            onChange={(e) => setField("productCode", e.target.value)}
          />
        </Field>

        <h4 className="text-sm font-bold text-gray-700 border-b pb-2 pt-2">
          ตัวเลือกการขาย
        </h4>

        <Field label="ประเภทการขาย">
          <div className="flex items-center gap-6 h-[42px]">
            {["cash", "credit"].map((v) => (
              <label
                key={v}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium"
              >
                <input
                  type="radio"
                  name="saleType"
                  value={v}
                  checked={formData.saleType === v}
                  onChange={() => setField("saleType", v)}
                  className="accent-gray-800"
                />
                {v === "cash" ? "เงินสด" : "เครดิต"}
              </label>
            ))}
          </div>
        </Field>
        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex items-center gap-6 h-[42px]">
            {["include", "exclude"].map((v) => (
              <label
                key={v}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium"
              >
                <input
                  type="radio"
                  name="vatType"
                  value={v}
                  checked={formData.vatType === v}
                  onChange={() => setField("vatType", v)}
                  className="accent-gray-800"
                />
                {v === "include" ? "รวม VAT" : "แยก VAT"}
              </label>
            ))}
          </div>
        </Field>
        <Field label="วิธีการชำระเงิน">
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
        </Field>
      </div>
    </div>
  );
};
