import DatePicker from "@/components/forms/DatePicker";
import { FormField as Field, InputField, Button } from "@/components/forms";
import { FormSection } from "@/components/forms/FormLayout";
import { LookupField } from "../../../../../stock/components";
import { NumField } from "../../../../components";
import { RiFileTextLine } from "react-icons/ri";

export const CustomerTab = ({
  formData,
  setField,
  setModalOpen,
  activeBranches,
  customerLookupData,
  prefixLookupData,
  paymentMethodLookupData,
  salespersonLookupData,
}: any) => {
  return (
    <div className="space-y-8 bg-white p-6 rounded-3xl border border-gray-200">
      {/* กลุ่ม 1: ข้อมูลเอกสาร */}
      <FormSection title="ข้อมูลเอกสาร" cols={3} showDivider={false}>
        <Field label="ทำสัญญาขายที่สาขา">
          <LookupField
            label=""
            value={
              activeBranches.find((b: any) => b.id === formData.branch_id)
                ?.branch_name ?? ""
            }
            placeholder="เลือกสาขา"
            onClick={() => setModalOpen("branchModalOpen", true)}
          />
        </Field>
        <Field label="เลขที่สัญญา">
          <DatePicker
            value={formData.saleDocumentNo ?? ""}
            onChange={(val) => setField("saleDocumentNo", val)}
          />
        </Field>
        <Field label="วันทำสัญญา">
          <DatePicker
            value={formData.contractDate ?? ""}
            onChange={(val) => setField("contractDate", val)}
          />
        </Field>

        <Field label="รหัสลูกค้า">
          <LookupField
            label=""
            value={formData.customerCode || formData.customerId || ""}
            onChange={(val: string | number) => {
              const found = (customerLookupData || []).find((c: any) => c.customerCode === val);
              setField("customerCode", String(val));
              setField("customerId", String(val));
              if (found) setField("customerName", found.customerName ?? "");
            }}
            placeholder="พิมพ์ค้นหาลูกค้า..."
            options={(customerLookupData || []).map((c: any) => ({ value: c.customerCode, label: `${c.customerCode} - ${c.customerName}` }))}
            onClick={() => setModalOpen("customerModalOpen", true)}
          />
        </Field>
        <Field label="เลขที่ใบอนุมัติ">
          <DatePicker
            value={formData.approvalNo ?? ""}
            onChange={(val) => setField("approvalNo", val)}
          />
        </Field>
      </FormSection>

      {/* กลุ่ม 2: ข้อมูลลูกค้า */}
      <FormSection title="ข้อมูลลูกค้า" cols={3}>
        <Field label="คำนำหน้า">
          <LookupField
            label=""
            value={formData.prefix ?? ""}
            onChange={(val: string | number) => setField("prefix", String(val))}
            placeholder="พิมพ์ค้นหาคำนำหน้า..."
            options={(prefixLookupData || []).map((p: any) => ({ value: p.prefix ?? '', label: p.prefix ?? '' }))}
            onClick={() => setModalOpen("prefixModalOpen", true)}
          />
        </Field>
        <Field label="ชื่อจริง">
          <InputField
            placeholder="ชื่อจริง"
            value={formData.firstName ?? ""}
            onChange={(e) => setField("firstName", e.target.value)}
          />
        </Field>
        <Field
          label="นามสกุล"
          labelRight={
            <Button
              variant="outline"
              size="sm"
              icon={RiFileTextLine}
              onClick={() => setModalOpen("customerAddressModalOpen", true)}
            >
              รายละเอียด
            </Button>
          }
        >
          <InputField
            placeholder="นามสกุล"
            value={formData.lastName ?? ""}
            onChange={(e) => setField("lastName", e.target.value)}
          />
        </Field>
      </FormSection>

      {/* กลุ่ม 3: ข้อมูลการเงิน */}
      <FormSection title="ข้อมูลการเงิน" cols={3}>
        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex items-center gap-6 h-[42px] px-4 border border-gray-200 rounded-xl bg-gray-50/50">
            {["include", "exclude"].map((v) => (
              <label
                key={v}
                className="flex items-center gap-2.5 text-sm font-medium text-gray-700 cursor-pointer"
              >
                <input
                  type="radio"
                  name="vatType"
                  value={v}
                  checked={formData.vatType === v}
                  onChange={() => setField("vatType", v)}
                  className="w-4 h-4 text-gray-900 focus:ring-gray-900 cursor-pointer"
                />
                {v === "include" ? "รวม VAT" : "แยก VAT"}
              </label>
            ))}
          </div>
        </Field>
        <Field label="อัตราภาษี (%)">
          <NumField
            value={formData.vatRate ?? 7}
            onChange={(val) => setField("vatRate", val)}
          />
        </Field>
        <Field label="การชำระเงิน">
          <LookupField
            label=""
            value={formData.paymentMethod ?? ""}
            onChange={(val: string | number) => setField("paymentMethod", String(val))}
            placeholder="พิมพ์ค้นหาวิธีการชำระเงิน..."
            options={(paymentMethodLookupData || []).map((p: any) => ({ value: p.paymentMethod ?? '', label: p.paymentMethod ?? '' }))}
            onClick={() => setModalOpen("paymentMethodModalOpen", true)}
          />
        </Field>
      </FormSection>

      {/* กลุ่ม 4: เครดิตและการขาย */}
      <FormSection title="เครดิตและการขาย" cols={3}>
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
        <Field label="รหัสพนักงานขาย">
          <LookupField
            label=""
            value={formData.salespersonId ?? ""}
            onChange={(val: string | number) => setField("salespersonId", String(val))}
            placeholder="พิมพ์ค้นหาพนักงานขาย..."
            options={(salespersonLookupData || []).map((s: any) => ({ value: s.salespersonId ?? '', label: s.salespersonId ?? '' }))}
            onClick={() => setModalOpen("salespersonModalOpen", true)}
          />
        </Field>

        <Field label="ค่านายหน้าขาย">
          <NumField
            value={formData.commission ?? 0}
            onChange={(val) => setField("commission", val)}
          />
        </Field>
        <Field label="เลขที่ใบปล่อยรถ">
          <DatePicker
            value={formData.releaseNo ?? ""}
            onChange={(val) => setField("releaseNo", val)}
          />
        </Field>
        <Field label="วันที่ปล่อยรถ">
          <DatePicker
            value={formData.releaseDate ?? ""}
            onChange={(val) => setField("releaseDate", val)}
          />
        </Field>
      </FormSection>
    </div>
  );
};
