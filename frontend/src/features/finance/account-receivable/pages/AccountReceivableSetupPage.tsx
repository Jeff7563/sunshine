import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  TbFileInvoice,
  TbPrinter,
  TbReceiptTax,
  TbPlus,
  TbTrash,
  TbSearch,
  TbDeviceFloppy,
  TbX,
  TbDoorExit,
} from "react-icons/tb";

import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import FormSection from "@/features/parameters/shared/components/FormSection";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import RHFFormInput from "@/features/parameters/shared/components/RHFFormInput";
import { Alert } from "../../../../utils/sweetalert";
import { DashboardMainTable } from "@/components";
import { LookupInput } from "@/components/forms";
import { ARSetupSchema, defaultARFormData, ARSetupFormData } from "../types";

const MockLookup = (props: any) => (
  <LookupInput
    {...props}
    displayValue={props.value || ""}
    lookupTitle="ค้นหา"
    lookupData={[]}
    lookupColumns={[{ header: "ID", key: "id", width: "100%" }]}
    onSelect={(item: any) => props.onChange?.(item?.id)}
  />
);

// Mock Hook since API is not ready
const useAccountReceivableSetup = () => {
  const [items] = useState<any[]>([]);
  return {
    data: items,
    loading: false,
    error: null,
    createAR: async (data: any) => console.log("Created", data),
    updateAR: async (id: number, data: any) => console.log("Updated", id, data),
    deleteAR: async (id: number) => console.log("Deleted", id),
  };
};

const AccountReceivableSetupPage = () => {
  const { data: items, createAR, updateAR, deleteAR } = useAccountReceivableSetup();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const methods = useForm<ARSetupFormData>({
    resolver: zodResolver(ARSetupSchema) as any,
    defaultValues: defaultARFormData,
  });

  const { watch, reset, handleSubmit } = methods;
  const formData = watch();

  const docType = watch("doc_type");

  const onSubmit = async (data: ARSetupFormData) => {
    try {
      if (editingId !== null) {
        await updateAR(editingId, data);
      } else {
        await createAR(data);
      }
      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        "ข้อมูลถูกบันทึกเรียบร้อยแล้ว"
      );
      reset(defaultARFormData);
      setEditingId(null);
    } catch (err: any) {
      await Alert.error("บันทึกไม่สำเร็จ", err.message);
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    reset(item);
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;
    try {
      await deleteAR(id);
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err: any) {
      await Alert.error("ลบไม่สำเร็จ", err.message);
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="บันทึกตั้งลูกหนี้/เพิ่มหนี้/ลดหนี้"
        subtitle="Account Receivable Setup"
        icon={TbFileInvoice}
      />

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <FormSection id="form-section" title="ข้อมูลตั้งลูกหนี้" icon={TbFileInvoice}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                <MockLookup
                  label="รหัสสาขา"
                  value={formData.branch_code}
                  onChange={(val: any) => methods.setValue("branch_code", val)}
                  onLookup={() => console.log("Lookup Branch")}
                />
                <MockLookup
                  label="ประเภทการขาย"
                  value={formData.sales_type}
                  onChange={(val: any) => methods.setValue("sales_type", val)}
                  onLookup={() => console.log("Lookup Sales Type")}
                />
                <MockLookup
                  label="เลขที่สัญญา"
                  value={formData.contract_no || ""}
                  onChange={(val: any) => methods.setValue("contract_no", val)}
                  onLookup={() => console.log("Lookup Contract")}
                />
                <MockLookup
                  label="รหัสลูกค้า"
                  value={formData.customer_code}
                  onChange={(val: any) => methods.setValue("customer_code", val)}
                  onLookup={() => console.log("Lookup Customer")}
                />
                <MockLookup
                  label="รับชำระค่า"
                  value={formData.payment_for || ""}
                  onChange={(val: any) => methods.setValue("payment_for", val)}
                  onLookup={() => console.log("Lookup Payment")}
                />
                <MockLookup
                  label="อ้างถึงใบมัดจำ"
                  value={formData.ref_deposit_no || ""}
                  onChange={(val: any) => methods.setValue("ref_deposit_no", val)}
                  onLookup={() => console.log("Lookup Deposit")}
                />
                <MockLookup
                  label="สาเหตุที่ลดหนี้"
                  value={formData.reason_credit_note || ""}
                  onChange={(val: any) => methods.setValue("reason_credit_note", val)}
                  onLookup={() => console.log("Lookup Reason")}
                />
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <RHFFormInput
                    name="ar_date"
                    label="วันที่ตั้งหนี้"
                    type="date"
                  />
                  <RHFFormInput
                    name="doc_no"
                    label="เลขที่เอกสาร"
                    placeholder="อัตโนมัติ"
                    disabled
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <RHFFormInput
                    name="due_date"
                    label="วันครบกำหนดชำระ"
                    type="date"
                  />
                </div>
                <MockLookup
                  label="เลขตัวถัง"
                  value={formData.chassis_no || ""}
                  onChange={(val: any) => methods.setValue("chassis_no", val)}
                  onLookup={() => console.log("Lookup Chassis")}
                />
                <RHFFormInput
                  name="customer_name"
                  label="ชื่อ-นามสกุล"
                  placeholder="ชื่อลูกค้า"
                />
                <RHFFormInput
                  name="details"
                  label="รายละเอียด"
                  placeholder="ระบุรายละเอียด"
                />
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <RHFFormInput
                      name="amount"
                      label="จำนวนเงิน"
                      type="number"
                      placeholder="0.00"
                    />
                  </div>
                  <span className="mt-8 text-gray-500 font-medium">บาท</span>
                </div>
              </div>
            </div>

            {/* Middle Section: Radios */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="border rounded p-4 bg-gray-50">
                <label className="block text-sm font-semibold text-gray-700 mb-3">ประเภทเอกสาร</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="1" {...methods.register("doc_type")} className="text-primary-600 focus:ring-primary-500" />
                    <span>1. ใบแจ้งหนี้</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="2" {...methods.register("doc_type")} className="text-primary-600 focus:ring-primary-500" />
                    <span>2. ใบลดหนี้</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="3" {...methods.register("doc_type")} className="text-primary-600 focus:ring-primary-500" />
                    <span>3. ใบเพิ่มหนี้</span>
                  </label>
                </div>
              </div>

              <div className="border rounded p-4 bg-gray-50">
                <label className="block text-sm font-semibold text-gray-700 mb-3">ประเภทการขาย</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="1" {...methods.register("sale_category")} className="text-primary-600 focus:ring-primary-500" />
                    <span>1. สินค้า (ออกใบกำกับทันที)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" value="2" {...methods.register("sale_category")} className="text-primary-600 focus:ring-primary-500" />
                    <span>2. บริการ (ออกใบกำกับเมื่อรับเงิน)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Bottom Section: For CN/DN */}
            {(docType === "2" || docType === "3") && (
              <div className="mt-6 border-t pt-6 border-gray-200">
                <h4 className="text-sm font-bold text-gray-700 mb-4 text-center bg-gray-100 p-2 rounded">(กรณีเป็นใบลดหนี้ / เพิ่มหนี้)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <MockLookup
                      label="อ้างอิงเลขที่เอกสาร"
                      value={formData.ref_doc_no || ""}
                      onChange={(val: any) => methods.setValue("ref_doc_no", val)}
                      onLookup={() => console.log("Lookup Ref Doc")}
                    />
                    <RHFFormInput
                      name="tax_inv_no"
                      label="เลขที่ใบกำกับภาษี"
                    />
                    <RHFFormInput
                      name="tax_inv_date"
                      label="วันที่ใบกำกับภาษี"
                      type="date"
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <RHFFormInput
                          name="tax_rate"
                          label="อัตราภาษี"
                          type="number"
                        />
                      </div>
                      <span className="mt-8 text-gray-500 font-medium">%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <RHFFormInput
                          name="amount_before_tax"
                          label="มูลค่าก่อนภาษี"
                          type="number"
                        />
                      </div>
                      <span className="mt-8 text-gray-500 font-medium">บาท</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <RHFFormInput
                          name="vat_amount"
                          label="ภาษีมูลค่าเพิ่ม"
                          type="number"
                        />
                      </div>
                      <span className="mt-8 text-gray-500 font-medium">บาท</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <RHFFormInput
                          name="total_amount_with_tax"
                          label="มูลค่ารวมภาษี"
                          type="number"
                        />
                      </div>
                      <span className="mt-8 text-gray-500 font-medium">บาท</span>
                      <span className="mt-8 text-red-500 text-xs whitespace-nowrap ml-2">คีย์ได้ ± 0.03</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between mt-8 pt-4 border-t gap-2 bg-gray-50 p-3 rounded">
              <div className="flex gap-2">
                <button type="button" className="btn btn-secondary flex items-center gap-1 bg-white border shadow-sm">
                  <TbPrinter /> Print
                </button>
                <button type="button" className="btn btn-secondary flex items-center gap-1 bg-white border shadow-sm">
                  <TbReceiptTax /> ใบกำกับภาษี
                </button>
              </div>

              <div className="flex gap-2">
                <button type="button" onClick={() => reset(defaultARFormData)} className="btn btn-primary flex items-center gap-1">
                  <TbPlus /> เพิ่ม
                </button>
                <button type="button" className="btn btn-danger flex items-center gap-1 bg-red-50 text-red-600 border-red-200">
                  <TbTrash /> ลบ
                </button>
                <button type="button" className="btn btn-secondary flex items-center gap-1 bg-white border shadow-sm">
                  <TbSearch /> สอบถาม
                </button>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-success flex items-center gap-1 bg-green-50 text-green-700 border-green-200">
                  <TbDeviceFloppy /> บันทึก
                </button>
                <button type="button" onClick={() => reset(defaultARFormData)} className="btn btn-secondary flex items-center gap-1 bg-white border shadow-sm text-gray-500">
                  <TbX /> ยกเลิก
                </button>
                <button type="button" className="btn btn-secondary flex items-center gap-1 bg-white border shadow-sm text-red-500">
                  <TbDoorExit /> Close
                </button>
              </div>
            </div>

          </FormSection>
        </form>
      </FormProvider>

      {/* Data Table */}
      <FormSection title="รายการตั้งลูกหนี้" icon={TbFileInvoice}>
        <div className="mb-4">
          <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารายการ..." />
        </div>
        <DashboardMainTable
          title="รายการตั้งลูกหนี้"
          icon={TbFileInvoice}
          columns={[
            { header: "เลขที่เอกสาร", key: "doc_no" },
            { header: "ชื่อลูกค้า", key: "customer_name" },
            { header: "จำนวนเงิน", key: "amount" },
            {
              header: "จัดการ",
              key: "actions",
              render: (row: any) => (
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(row)} className="text-blue-500">Edit</button>
                  <button onClick={() => handleDelete(row.id)} className="text-red-500">Delete</button>
                </div>
              )
            }
          ]}
          data={items}
        />
      </FormSection>
    </div>
  );
};

export default AccountReceivableSetupPage;
