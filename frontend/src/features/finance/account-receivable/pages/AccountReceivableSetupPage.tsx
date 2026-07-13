import { useState, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  TbFileInvoice,
  TbPrinter,
  TbReceiptTax,
  TbTrash,
  TbX,
  TbEdit,
} from "react-icons/tb";

import RHFFormInput from "@/components/setup/RHFFormInput";
import { Alert } from '@/utils/alerts/sweetalert';
import {
  DashboardMainTable,
  PageHeader,
  FeatureCard,
  ScrollToTop,
  StepFormLayout,
} from "@/components";
import { LookupInput } from "@/components/forms";
import { SalesStickyFormHeader } from '@/features/sales/components';
import { arSetupSchema, type ARSetupFormData } from '@/regionAPI/bk/bk_account_receivable/schemas';
import { defaultARFormData, useAccountReceivableSetup } from '@/regionAPI/bk/bk_account_receivable';

const EmptyLookup = (props: any) => (
  <LookupInput
    {...props}
    displayValue={props.value || ""}
    lookupTitle="ค้นหา"
    lookupData={[]}
    lookupColumns={[{ header: "ID", key: "id", width: "100%" }]}
    onSelect={(item: any) => props.onChange?.(item?.id)}
  />
);

const SimpleModal = ({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-100">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <span className="font-bold text-sm tracking-wide">{title}</span>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <TbX size={20} />
          </button>
        </div>
        <div className="p-6 text-sm text-slate-600">
          {children}
        </div>
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-150 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-700 transition-all text-xs active:scale-95 shadow-md shadow-primary-100"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};

const AccountReceivableSetupPage = () => {
  const { createAR, updateAR, deleteAR } = useAccountReceivableSetup();

  const [viewMode, setViewMode] = useState<"dashboard" | "form">("dashboard");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isTaxInvoiceModalOpen, setIsTaxInvoiceModalOpen] = useState(false);
  const [isCNDNModalOpen, setIsCNDNModalOpen] = useState(false);

  const [items, setItems] = useState<any[]>(() => [
    {
      id: 1,
      doc_no: "AR2607130001",
      doc_type: "1",
      sale_category: "1",
      branch_code: "HO",
      sales_type: "CASH",
      customer_code: "CUST-001",
      customer_name: "นายสมชาย ใจดี",
      ar_date: "2026-07-13",
      due_date: "2026-08-13",
      amount: 15000,
      details: "ตั้งลูกหนี้ค่าสินค้าและบริการ",
      tax_rate: 7,
      amount_before_tax: 14018.69,
      vat_amount: 981.31,
      total_amount_with_tax: 15000,
    },
    {
      id: 2,
      doc_no: "CN2607130002",
      doc_type: "2",
      sale_category: "2",
      branch_code: "BR-01",
      sales_type: "CREDIT",
      customer_code: "CUST-002",
      customer_name: "นางสาวสมศรี สุขเกษม",
      ar_date: "2026-07-12",
      due_date: "2026-08-12",
      amount: 2500,
      details: "ลดหนี้เนื่องจากบริการชำรุด",
      tax_rate: 7,
      amount_before_tax: 2336.45,
      vat_amount: 163.55,
      total_amount_with_tax: 2500,
      ref_doc_no: "AR2607130001",
      tax_inv_no: "TAX-26001",
      tax_inv_date: "2026-07-12",
    }
  ]);

  const methods = useForm<ARSetupFormData>({
    resolver: zodResolver(arSetupSchema) as any,
    defaultValues: defaultARFormData,
  });

  const { watch, reset, handleSubmit } = methods;
  const formData = watch();
  const docType = watch("doc_type");

  useEffect(() => {
    if (docType === "2" || docType === "3") {
      setIsCNDNModalOpen(true);
    } else {
      setIsCNDNModalOpen(false);
    }
  }, [docType]);

  const onSubmit = async (data: ARSetupFormData) => {
    try {
      if (editingId !== null) {
        await updateAR(editingId, data);
        setItems(items.map((item) => item.id === editingId ? { ...item, ...data } : item));
      } else {
        const newId = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
        const newDocNo = data.doc_no || `${data.doc_type === '1' ? 'AR' : data.doc_type === '2' ? 'CN' : 'DN'}${new Date().getFullYear().toString().slice(-2)}${(new Date().getMonth()+1).toString().padStart(2, '0')}${newId.toString().padStart(4, '0')}`;
        const newItem = { id: newId, doc_no: newDocNo, ...data };
        await createAR(data);
        setItems([newItem, ...items]);
      }
      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        "ข้อมูลถูกบันทึกเรียบร้อยแล้ว"
      );
      reset(defaultARFormData);
      setEditingId(null);
      setViewMode("dashboard");
    } catch (err: any) {
      await Alert.error("บันทึกไม่สำเร็จ", err.message);
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    reset(item);
    setViewMode("form");
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?");
    if (!result.isConfirmed) return;
    try {
      await deleteAR(id);
      setItems(items.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err: any) {
      await Alert.error("ลบไม่สำเร็จ", err.message);
    }
  };

  const goBack = () => {
    setViewMode("dashboard");
    reset(defaultARFormData);
    setEditingId(null);
  };

  const filteredRecords = items.filter((item) => {
    const q = searchTerm.toLowerCase();
    return (
      (item.doc_no || "").toLowerCase().includes(q) ||
      (item.customer_name || "").toLowerCase().includes(q) ||
      (item.customer_code || "").toLowerCase().includes(q)
    );
  });

  if (viewMode === "form") {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <StepFormLayout
              collapsibleSidebar={true}
              tools={
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setIsPrintModalOpen(true)}
                    className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group mb-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                      </div>
                      <div>
                        <span className="block text-[13px] font-bold text-zinc-700 group-hover:text-primary-700">พิมพ์เอกสาร</span>
                        <span className="block text-[11px] text-zinc-500">Print Document</span>
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTaxInvoiceModalOpen(true)}
                    className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbReceiptTax size={18} />
                      </div>
                      <div>
                        <span className="block text-[13px] font-bold text-zinc-700 group-hover:text-primary-700">ใบกำกับภาษี</span>
                        <span className="block text-[11px] text-zinc-500">Tax Invoice</span>
                      </div>
                    </div>
                  </button>
                </div>
              }
              header={
                <SalesStickyFormHeader
                  title="บันทึกตั้งลูกหนี้/เพิ่มหนี้/ลดหนี้"
                  icon={TbFileInvoice}
                  onBack={goBack}
                  onCancel={goBack}
                  newLabel="เพิ่มรายการใหม่"
                  onNew={() => {
                    reset(defaultARFormData);
                    setEditingId(null);
                  }}
                  docNo={formData.doc_no || 'รอสร้างอัตโนมัติ'}
                  docLabel="เลขที่เอกสาร"
                  recorderName="System User"
                  recordDate={formData.ar_date || '-'}
                  saveLabel="บันทึก"
                  onSave={handleSubmit(onSubmit)}
                />
              }
            >
              <div className="flex flex-col gap-6 w-full">
                {/* Section 1: Main Fields */}
                <div className="border border-zinc-200 rounded-xl overflow-hidden shadow-sm bg-white">
                  <div className="px-6 py-3 bg-gray-50/80 border-b border-zinc-150">
                    <h2 className="text-sm font-bold text-zinc-800 flex items-center gap-2">
                      <TbFileInvoice className="text-primary-500" size={18} />
                      ข้อมูลตั้งลูกหนี้
                    </h2>
                  </div>
                  <div className="p-6 bg-white space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Column 1 */}
                      <div className="space-y-4">
                        <EmptyLookup
                          label="รหัสสาขา"
                          value={formData.branch_code}
                          onChange={(val: any) => methods.setValue("branch_code", val)}
                          onLookup={() => console.log("Lookup Branch")}
                        />
                        <EmptyLookup
                          label="ประเภทการขาย"
                          value={formData.sales_type}
                          onChange={(val: any) => methods.setValue("sales_type", val)}
                          onLookup={() => console.log("Lookup Sales Type")}
                        />
                        <EmptyLookup
                          label="เลขที่สัญญา"
                          value={formData.contract_no || ""}
                          onChange={(val: any) => methods.setValue("contract_no", val)}
                          onLookup={() => console.log("Lookup Contract")}
                        />
                        <EmptyLookup
                          label="รหัสลูกค้า"
                          value={formData.customer_code}
                          onChange={(val: any) => methods.setValue("customer_code", val)}
                          onLookup={() => console.log("Lookup Customer")}
                        />
                        <EmptyLookup
                          label="รับชำระค่า"
                          value={formData.payment_for || ""}
                          onChange={(val: any) => methods.setValue("payment_for", val)}
                          onLookup={() => console.log("Lookup Payment")}
                        />
                      </div>

                      {/* Column 2 */}
                      <div className="space-y-4">
                        <EmptyLookup
                          label="อ้างถึงใบมัดจำ"
                          value={formData.ref_deposit_no || ""}
                          onChange={(val: any) => methods.setValue("ref_deposit_no", val)}
                          onLookup={() => console.log("Lookup Deposit")}
                        />
                        <EmptyLookup
                          label="สาเหตุที่ลดหนี้"
                          value={formData.reason_credit_note || ""}
                          onChange={(val: any) => methods.setValue("reason_credit_note", val)}
                          onLookup={() => console.log("Lookup Reason")}
                        />
                        <EmptyLookup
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
                      </div>

                      {/* Column 3 */}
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
                      <div className="border border-zinc-150 rounded-xl p-4 bg-gray-50/50">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">ประเภทเอกสาร</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 cursor-pointer select-none transition-all min-h-[42px]">
                            <input type="radio" value="1" {...methods.register("doc_type")} className="h-4.5 w-4.5 rounded-full border-slate-350 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500" />
                            <span className="text-xs font-bold text-slate-500">1. ใบแจ้งหนี้</span>
                          </label>
                          <label className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 cursor-pointer select-none transition-all min-h-[42px]">
                            <input type="radio" value="2" {...methods.register("doc_type")} className="h-4.5 w-4.5 rounded-full border-slate-350 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500" />
                            <span className="text-xs font-bold text-slate-500">2. ใบลดหนี้</span>
                          </label>
                          <label className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 cursor-pointer select-none transition-all min-h-[42px]">
                            <input type="radio" value="3" {...methods.register("doc_type")} className="h-4.5 w-4.5 rounded-full border-slate-350 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500" />
                            <span className="text-xs font-bold text-slate-500">3. ใบเพิ่มหนี้</span>
                          </label>
                        </div>
                          {(docType === "2" || docType === "3") && (
                            <button
                              type="button"
                              onClick={() => setIsCNDNModalOpen(true)}
                              className="mt-2 text-xs font-bold text-primary-600 hover:text-primary-700 underline flex items-center gap-1 active:scale-95 transition-all"
                            >
                              <TbEdit size={14} /> แก้ไขข้อมูล ใบลดหนี้/เพิ่มหนี้
                            </button>
                          )}
                      </div>

                      <div className="border border-zinc-150 rounded-xl p-4 bg-gray-50/50">
                        <label className="block text-sm font-semibold text-gray-700 mb-3">ประเภทการขาย</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 cursor-pointer select-none transition-all min-h-[42px]">
                            <input type="radio" value="1" {...methods.register("sale_category")} className="h-4.5 w-4.5 rounded-full border-slate-350 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500" />
                            <span className="text-xs font-bold text-slate-500">1. สินค้า (ออกใบกำกับทันที)</span>
                          </label>
                          <label className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 cursor-pointer select-none transition-all min-h-[42px]">
                            <input type="radio" value="2" {...methods.register("sale_category")} className="h-4.5 w-4.5 rounded-full border-slate-350 text-primary-600 focus:ring-primary-500/20 focus:ring-2 cursor-pointer transition-all accent-primary-500" />
                            <span className="text-xs font-bold text-slate-500">2. บริการ (ออกใบกำกับเมื่อรับเงิน)</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Remark Section */}
                    <div className="mt-6">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">หมายเหตุ</label>
                      <textarea
                        {...methods.register("remark")}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none resize-none"
                        rows={3}
                        placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)..."
                      />
                    </div>
                  </div>
                </div>




              </div>
            </StepFormLayout>

            {/* Modal Popups */}
            <SimpleModal
              open={isPrintModalOpen}
              title="พิมพ์เอกสารตั้งลูกหนี้"
              onClose={() => setIsPrintModalOpen(false)}
            >
              <div className="space-y-4">
                <p className="font-semibold text-slate-700">ยืนยันการพิมพ์เอกสารตั้งลูกหนี้/เพิ่มหนี้/ลดหนี้</p>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-1">
                  <div>เลขที่เอกสาร: {formData.doc_no || "รอสร้างอัตโนมัติ"}</div>
                  <div>ประเภทเอกสาร: {formData.doc_type === "1" ? "ใบแจ้งหนี้" : formData.doc_type === "2" ? "ใบลดหนี้" : "ใบเพิ่มหนี้"}</div>
                  <div>ลูกค้า: {formData.customer_name || "-"} ({formData.customer_code || "-"})</div>
                  <div>จำนวนเงินรวม: ฿{(formData.amount ?? 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</div>
                </div>
                <p className="text-xs text-slate-400">ระบบจะทำการสร้างไฟล์เอกสาร PDF พร้อมสำหรับพิมพ์...</p>
              </div>
            </SimpleModal>

            <SimpleModal
              open={isTaxInvoiceModalOpen}
              title="พิมพ์ใบกำกับภาษี"
              onClose={() => setIsTaxInvoiceModalOpen(false)}
            >
              <div className="space-y-4">
                <p className="font-semibold text-slate-700">ยืนยันการพิมพ์ใบกำกับภาษี</p>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs space-y-1">
                  <div>เลขที่ใบกำกับภาษี: {formData.tax_inv_no || "ไม่มี / อ้างอิงอัตโนมัติ"}</div>
                  <div>วันที่ใบกำกับภาษี: {formData.tax_inv_date || "-"}</div>
                  <div>มูลค่าก่อนภาษี: ฿{(formData.amount_before_tax ?? 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</div>
                  <div>ภาษีมูลค่าเพิ่ม: ฿{(formData.vat_amount ?? 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</div>
                  <div>ราคารวมภาษี: ฿{(formData.total_amount_with_tax ?? 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}</div>
                </div>
                <p className="text-xs text-slate-400">ระบบจะดึงแบบฟอร์มใบกำกับภาษีสำเร็จรูปและจัดเตรียมเอกสาร...</p>
              </div>
            </SimpleModal>

            <SimpleModal
              open={isCNDNModalOpen}
              title={docType === "2" ? "ข้อมูลเพิ่มเติม ใบลดหนี้ (Credit Note)" : "ข้อมูลเพิ่มเติม ใบเพิ่มหนี้ (Debit Note)"}
              onClose={() => setIsCNDNModalOpen(false)}
            >
              <div className="space-y-4">
                <EmptyLookup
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
                <RHFFormInput
                  name="cn_dn_remark"
                  label="หมายเหตุ (ลดหนี้ / เพิ่มหนี้)"
                  placeholder="ระบุหมายเหตุเฉพาะใบลดหนี้/ใบเพิ่มหนี้..."
                />
              </div>
            </SimpleModal>
          </form>
        </FormProvider>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
      <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
        <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
          <PageHeader
            icon={TbFileInvoice}
            title="บันทึกตั้งลูกหนี้/เพิ่มหนี้/ลดหนี้ (การเงิน)"
            breadcrumbs={[
              { label: "การเงิน" },
              { label: "บันทึกตั้งลูกหนี้/เพิ่มหนี้/ลดหนี้", active: true },
            ]}
          />
        </div>

        <div className="max-w-xl">
          <FeatureCard
            icon={TbFileInvoice}
            title="บันทึกตั้งลูกหนี้"
            description="บันทึกตั้งลูกหนี้, ใบลดหนี้, หรือใบเพิ่มหนี้ใหม่"
            variant="accent"
            onClick={() => {
              reset(defaultARFormData);
              setEditingId(null);
              setViewMode("form");
            }}
          />
        </div>

        <DashboardMainTable
          title="รายการประวัติการตั้งลูกหนี้"
          subtitle="RECENT ACCOUNT RECEIVABLE SETUP HISTORY"
          icon={TbFileInvoice}
          data={filteredRecords}
          searchConfig={{
            value: searchTerm,
            onChange: setSearchTerm,
            placeholder: "ค้นหาเลขที่เอกสาร, ลูกค้า...",
          }}
          columns={[
            {
              header: "เลขที่เอกสาร",
              key: "doc_no",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
              className: "text-primary-600 font-bold group-hover:underline font-mono text-xs",
              width: "180px",
            },
            {
              header: "ประเภทเอกสาร",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
              render: (item: any) => {
                const labels = { "1": "ใบแจ้งหนี้", "2": "ใบลดหนี้", "3": "ใบเพิ่มหนี้" };
                const badgeClasses = {
                  "1": "bg-blue-50 text-blue-600 border-blue-100",
                  "2": "bg-amber-50 text-amber-600 border-amber-100",
                  "3": "bg-purple-50 text-purple-600 border-purple-100",
                };
                return (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeClasses[item.doc_type as "1"|"2"|"3"] || ""}`}>
                    {labels[item.doc_type as "1"|"2"|"3"] || item.doc_type}
                  </span>
                );
              },
              align: "center",
              width: "120px",
            },
            {
              header: "วันที่เอกสาร",
              key: "ar_date",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
              width: "120px",
            },
            {
              header: "ลูกค้า",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
              render: (item: any) => (
                <div className="flex flex-col">
                  <span className="text-slate-700 font-mono text-xs">{item.customer_code}</span>
                  <span className="text-xs text-slate-500">{item.customer_name}</span>
                </div>
              ),
            },
            {
              header: "จำนวนเงิน",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b border-r px-4 py-3",
              render: (item: any) => (
                <span className="font-bold text-slate-900 tabular-nums">
                  ฿{(item.amount ?? 0).toLocaleString("th-TH", { minimumFractionDigits: 2 })}
                </span>
              ),
              align: "right",
              width: "140px",
            },
            {
              header: "จัดการ",
              headerClassName: "bg-white text-gray-500 border-gray-200 font-semibold text-xs uppercase border-b px-4 py-3",
              render: (item: any) => (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(item);
                    }}
                    className="p-2 text-slate-300 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-all"
                    title="แก้ไขรายการ"
                  >
                    <TbEdit size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      void handleDelete(item.id);
                    }}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                    title="ลบรายการ"
                  >
                    <TbTrash size={18} />
                  </button>
                </div>
              ),
              align: "center",
              width: "80px",
            },
          ]}
          onRowClick={(record) => handleEdit(record)}
          isWhiteHeader
        />
      </div>
      <ScrollToTop />
    </div>
  );
};

export default AccountReceivableSetupPage;
