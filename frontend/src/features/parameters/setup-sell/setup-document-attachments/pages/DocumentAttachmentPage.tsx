<<<<<<< HEAD
import { useEffect, useMemo, useRef, useState } from "react";
import { TbPlus, TbX, TbPaperclip, TbPhoto, TbUpload, TbEye } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";
import LookupInput from "../../../../../components/LookupInput";
import type { LookupColumn } from "../../../../../components/LookupModal";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useDocumentAttachment } from "../hooks/useDocumentAttachment";
import { documentAttachmentApi } from "../services/documentAttachmentApi";
import type {
  DocumentAttachmentFormData,
  DocumentAttachmentItem,
} from "../types";
import { MOCK_DOCUMENT_TYPES as DOCUMENT_LOOKUP_DATA } from "@/mocks";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
=======
﻿import { useEffect, useMemo, useRef, useState } from 'react';
import { TbEdit, TbTrash, TbPlus, TbX, TbPaperclip, TbPhoto, TbUpload, TbEye } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';
import LookupInput from '../../../../../components/LookupInput';
import type { LookupColumn } from '../../../../../components/LookupModal';
import FormInput from '../../../shared/components/FormInput';
import IsActive from '../../../shared/components/IsActive';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import FormSection from '../../../shared/components/FormSection';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useDocumentAttachment } from '../hooks/useDocumentAttachment';
import { documentAttachmentApi } from '../services/documentAttachmentApi';
import type { DocumentAttachmentFormData, DocumentAttachmentItem } from '../types';
>>>>>>> c210bc1da257681e17a68602b96640504cae594f

// ---------------------------------------------------------------------------
// Photo upload field
// ---------------------------------------------------------------------------
interface PhotoUploadFieldProps {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
}

const PhotoUploadField = ({
  label,
  value,
  onChange,
}: PhotoUploadFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange(reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handlePreview = () => {
    if (!value) return;
    const w = window.open();
    if (w) {
      w.document.write(
        `<img src="${value}" style="max-width:100%;height:auto;" />`,
      );
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold text-gray-700 leading-tight">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <div
          className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
            value
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-gray-200 bg-gray-50 text-gray-400"
          }`}
        >
          <TbPhoto className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {value ? "อัพโหลดแล้ว" : "ยังไม่มีไฟล์"}
          </span>
        </div>

        {value && (
          <button
            type="button"
            onClick={handlePreview}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="ดูรูป"
          >
            <TbEye className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-orangeUKH text-white text-xs font-semibold hover:opacity-90 active:scale-95 transition-all"
          title="เลือกไฟล์"
        >
          <TbUpload className="w-3.5 h-3.5" />
          เลือกไฟล์
        </button>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbX className="w-4 h-4" />
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const PHOTO_FIELDS: { key: keyof DocumentAttachmentFormData; label: string }[] =
  [
    {
      key: "id_card_original_buyer",
      label: "รูปบัตรประชาชน (ผู้ซื้อ) - ต้นฉบับ",
    },
    {
      key: "id_card_original_guarantor",
      label: "รูปบัตรประชาชน (ผู้ค้ำ) - ต้นฉบับ",
    },
    { key: "id_card_copy_buyer", label: "รูปสำเนาบัตรประชาชน (ผู้ซื้อ)" },
    { key: "id_card_copy_guarantor", label: "รูปสำเนาบัตรประชาชน (ผู้ค้ำ)" },
    { key: "house_registration_copy", label: "รูปสำเนาทะเบียนบ้าน" },
    { key: "credit_sales_contract", label: "รูปหน้าสัญญาขายเชื่อ" },
    {
      key: "application_form_buyer",
      label: "รูปใบสมัคร (ผู้ซื้อ พร้อมลายเซ็น)",
    },
    {
      key: "application_form_guarantor",
      label: "รูปใบสมัคร (ผู้ค้ำ พร้อมลายเซ็น)",
    },
    { key: "guarantor_warning_letter", label: "รูปหนังสือเตือนผู้ค้ำประกัน" },
    { key: "trade_in_book_copy", label: "รูปรถนำเข้า - สำเนาเล่มทะเบียน" },
    {
      key: "trade_in_chassis_photo",
      label: "รูปรถนำเข้า - รอยขูดตัวถัง/เลขตัวถัง",
    },
    { key: "farmers_handbook", label: "รูปสมุดเกษตรกร" },
    { key: "additional_photo_1", label: "รูปเพิ่มเติม 1" },
    { key: "additional_photo_2", label: "รูปเพิ่มเติม 2" },
    { key: "additional_photo_3", label: "รูปเพิ่มเติม 3" },
  ];

const countPhotos = (item: DocumentAttachmentFormData): number =>
  PHOTO_FIELDS.filter(({ key }) => Boolean(item[key])).length;

const getDocumentDisplay = (
  code: string,
  items: DocumentAttachmentItem[],
): string => {
  if (!code) return "";
  const found = items.find((i) => i.document_code === code);
  if (!found) return code;
  return `${found.document_code} - ${found.document_name}`;
};

const defaultFormData: DocumentAttachmentFormData = {
  document_code: "",
  document_name: "",
  id_card_original_buyer: "",
  id_card_original_guarantor: "",
  id_card_copy_buyer: "",
  id_card_copy_guarantor: "",
  house_registration_copy: "",
  credit_sales_contract: "",
  application_form_buyer: "",
  application_form_guarantor: "",
  guarantor_warning_letter: "",
  trade_in_book_copy: "",
  trade_in_chassis_photo: "",
  farmers_handbook: "",
  additional_photo_1: "",
  additional_photo_2: "",
  additional_photo_3: "",
  is_active: true,
};

const documentLookupColumns: LookupColumn[] = [
  { key: "code", label: "รหัสเอกสาร" },
  { key: "document_name", label: "ชื่อเอกสาร" },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
const DocumentAttachmentPage = () => {
  const { data, loading } = useDocumentAttachment();
  const [items, setItems] = useState<DocumentAttachmentItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<DocumentAttachmentFormData>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["document_code", "document_name"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  // ── helpers ──────────────────────────────────────────────────────────────
  const setField = <K extends keyof DocumentAttachmentFormData>(
    key: K,
    value: DocumentAttachmentFormData[K],
  ) => setFormData((prev) => ({ ...prev, [key]: value }));

  const validateForm = () => {
    if (!formData.document_code.trim() || !formData.document_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาระบุรหัสเอกสารและชื่อเอกสาร");
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  // ── CRUD ─────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await documentAttachmentApi.update(editingId, formData);
        setItems((prev) => prev.map((i) => (i.id === editingId ? updated : i)));
      } else {
        const created = await documentAttachmentApi.create(formData);
        setItems((prev) => [...prev, created]);
      }
      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );
      resetForm();
    } catch (err) {
      console.error("Error saving document attachment:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลเอกสารแนบได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: DocumentAttachmentItem) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    try {
      const updated = await documentAttachmentApi.update(id, {
        ...item,
        is_active: value,
      });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );
    if (!result.isConfirmed) return;
    try {
      await documentAttachmentApi.delete(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting document attachment:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลเอกสารแนบได้",
      );
    }
  };

  // ── Table columns ─────────────────────────────────────────────────────────
  const columns: ColumnDefinition<DocumentAttachmentItem>[] = [
    { header: "รหัสเอกสาร", key: "document_code", width: "15%" },
    { header: "ชื่อเอกสาร", key: "document_name", width: "35%" },
    {
      header: "รูปที่แนบ",
      align: "center",
      width: "15%",
      render: (item) => (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orangeUKH border border-orange-100">
          <TbPhoto className="w-3.5 h-3.5" />
          {countPhotos(item)} / {PHOTO_FIELDS.length}
        </span>
      ),
    },
        {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            item.is_active !== false ? "text-green-600" : "text-red-600"
          }
        >
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
        {
      header: "จัดการ",
      align: "center",
      width: "20%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
    </>
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="จัดการเอกสารแนบ"
        subtitle="ตั้งค่าและจัดเก็บรูปภาพเอกสารแนบตามรหัสเอกสาร"
        icon={TbPaperclip}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null
              ? "แก้ไขข้อมูลเอกสารแนบ"
              : "เพิ่มข้อมูลเอกสารแนบใหม่"
          }
          icon={TbPaperclip}
        >
          {/* ── Document info ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div>
              <LookupInput
                label="รหัสเอกสาร"
                placeholder="เลือกรหัสเอกสาร..."
                value={formData.document_code}
                onChange={(value) => setField("document_code", value)}
                onSelect={(item) => {
                  setFormData((prev) => ({
                    ...prev,
                    document_code: String(item.code ?? ""),
                    document_name: String(item.document_name ?? ""),
                  }));
                }}
                lookupColumns={documentLookupColumns}
                lookupData={DOCUMENT_LOOKUP_DATA}
                lookupTitle="เลือกรหัสเอกสาร"
                displayValue={getDocumentDisplay(formData.document_code, items)}
                required
              />
            </div>

            <FormInput
              label="ชื่อเอกสาร"
              placeholder="ระบุชื่อเอกสาร"
              value={formData.document_name}
              onChange={(value) => setField("document_name", String(value))}
              required
            />

            <div className="flex items-center">
              <IsActive
                value={Boolean(formData.is_active ?? true)}
                onChange={(v) => setField("is_active", v)}
              />
            </div>
          </div>

          {/* ── Photo fields ── */}
          <div className="border-t border-gray-100 pt-5">
            <h4 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
              <span className="p-1 bg-orange-50 rounded border border-orange-100 text-orange-500">
                <TbPhoto className="w-4 h-4" />
              </span>
              รูปภาพเอกสารแนบ
            </h4>

            {/* บัตรประชาชน */}
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              บัตรประชาชน (ผู้ซื้อ + ผู้ค้ำ)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <PhotoUploadField
                label="รูปบัตรประชาชน (ผู้ซื้อ) - ต้นฉบับ"
                value={formData.id_card_original_buyer}
                onChange={(v) => setField("id_card_original_buyer", v)}
              />
              <PhotoUploadField
                label="รูปบัตรประชาชน (ผู้ค้ำ) - ต้นฉบับ"
                value={formData.id_card_original_guarantor}
                onChange={(v) => setField("id_card_original_guarantor", v)}
              />
              <PhotoUploadField
                label="รูปสำเนาบัตรประชาชน (ผู้ซื้อ)"
                value={formData.id_card_copy_buyer}
                onChange={(v) => setField("id_card_copy_buyer", v)}
              />
              <PhotoUploadField
                label="รูปสำเนาบัตรประชาชน (ผู้ค้ำ)"
                value={formData.id_card_copy_guarantor}
                onChange={(v) => setField("id_card_copy_guarantor", v)}
              />
            </div>

            {/* เอกสารสัญญา */}
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              เอกสารสัญญาและใบสมัคร
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <PhotoUploadField
                label="รูปสำเนาทะเบียนบ้าน"
                value={formData.house_registration_copy}
                onChange={(v) => setField("house_registration_copy", v)}
              />
              <PhotoUploadField
                label="รูปหน้าสัญญาขายเชื่อ"
                value={formData.credit_sales_contract}
                onChange={(v) => setField("credit_sales_contract", v)}
              />
              <PhotoUploadField
                label="รูปใบสมัคร (ผู้ซื้อ พร้อมลายเซ็นลูกค้า)"
                value={formData.application_form_buyer}
                onChange={(v) => setField("application_form_buyer", v)}
              />
              <PhotoUploadField
                label="รูปใบสมัคร (ผู้ค้ำ พร้อมลายเซ็นลูกค้า)"
                value={formData.application_form_guarantor}
                onChange={(v) => setField("application_form_guarantor", v)}
              />
            </div>

            {/* เอกสารผู้ค้ำ / รถ Trade-in */}
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              ผู้ค้ำประกัน / รถนำเข้า / เกษตรกร
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
              <PhotoUploadField
                label="รูปหนังสือเตือนผู้ค้ำประกัน"
                value={formData.guarantor_warning_letter}
                onChange={(v) => setField("guarantor_warning_letter", v)}
              />
              <PhotoUploadField
                label="รูปรถนำเข้า - สำเนาเล่มทะเบียน"
                value={formData.trade_in_book_copy}
                onChange={(v) => setField("trade_in_book_copy", v)}
              />
              <PhotoUploadField
                label="รูปรถนำเข้า - รอยขูดตัวถัง / เลขตัวถัง"
                value={formData.trade_in_chassis_photo}
                onChange={(v) => setField("trade_in_chassis_photo", v)}
              />
              <PhotoUploadField
                label="รูปสมุดเกษตรกร"
                value={formData.farmers_handbook}
                onChange={(v) => setField("farmers_handbook", v)}
              />
            </div>

            {/* รูปเพิ่มเติม */}
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
              รูปเพิ่มเติม
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PhotoUploadField
                label="รูปเพิ่มเติม 1"
                value={formData.additional_photo_1}
                onChange={(v) => setField("additional_photo_1", v)}
              />
              <PhotoUploadField
                label="รูปเพิ่มเติม 2"
                value={formData.additional_photo_2}
                onChange={(v) => setField("additional_photo_2", v)}
              />
              <PhotoUploadField
                label="รูปเพิ่มเติม 3"
                value={formData.additional_photo_3}
                onChange={(v) => setField("additional_photo_3", v)}
              />
            </div>
          </div>

          {/* ── Actions ── */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving
                ? "กำลังบันทึก..."
                : editingId !== null
                  ? "บันทึกการแก้ไข"
                  : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="รายการเอกสารแนบ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default DocumentAttachmentPage;
