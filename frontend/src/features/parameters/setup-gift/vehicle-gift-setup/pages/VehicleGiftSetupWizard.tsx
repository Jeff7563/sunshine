import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { FaGift, FaXmark, FaChevronDown } from "react-icons/fa6";
import { Alert } from "@/utils/sweetalert";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { VehicleGiftFormData, VehicleGiftSetupItem } from "../types";

import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePrFreebiePage } from '@/regionAPI/pr/pr_freebie/pageHooks/usePrFreebiePage';
type ModalType = "brand" | "model" | "gift" | null;

const INITIAL_FORM: VehicleGiftFormData = {
  brand_id: 0,
  brand_name: "",
  model_id: 0,
  model_name: "",
  freebie_ids: [],
};

interface QuickAddForm {
  name: string;
  code: string;
  remark: string;
  amount: string;
  is_active: boolean;
}

const INITIAL_QUICK_ADD: QuickAddForm = {
  name: "",
  code: "",
  remark: "",
  amount: "",
  is_active: true,
};

const VehicleGiftSetupWizard: React.FC = () => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [quickAddForm, setQuickAddForm] = useState<QuickAddForm>(INITIAL_QUICK_ADD);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpenGiftDropdown, setIsOpenGiftDropdown] = useState(false);
  const [giftSearchTerm, setGiftSearchTerm] = useState("");

  const giftDropdownRef = useRef<HTMLDivElement>(null);

  const { data: brands, createBrand } = usePdProductBrand();
  const { data: freebies, createPrFreebie } = usePrFreebiePage();

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<VehicleGiftSetupItem, VehicleGiftFormData>({
    initialData: [],
    initialForm: INITIAL_FORM,
    searchFields: ["brand_name", "model_name", "freebie_names"],
    toFormData: (item) => {
      const { id: _id, freebie_names: _names, ...form } = item;
      return form;
    },
    toItem: (form, id) => ({
      id,
      ...form,
      freebie_names: form.freebie_ids
        .map((freebieId) => freebies.find((f) => f.freebie_id === freebieId)?.freebie_name || "")
        .filter(Boolean)
        .join(", "),
    }),
    validate: (form) => {
      if (!form.brand_id) return "กรุณาเลือกแบรนด์";
      if (!form.model_id) return "กรุณาเลือกรุ่นหลัก";
      if (form.freebie_ids.length === 0) return "กรุณาเลือกของแถมอย่างน้อย 1 รายการ";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรายการรถ+ของแถมนี้?",
    entityLabel: "รถ+ของแถม",
  });

  const { data: models, createModel } = usePdProductModel(formData.brand_id || undefined);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (giftDropdownRef.current && !giftDropdownRef.current.contains(event.target as Node)) {
        setIsOpenGiftDropdown(false);
        setGiftSearchTerm("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const updateQuickAdd = (key: keyof QuickAddForm, value: QuickAddForm[keyof QuickAddForm]) => {
    setQuickAddForm((prev) => ({ ...prev, [key]: value }));
  };

  const openQuickAdd = (type: ModalType) => {
    setQuickAddForm(INITIAL_QUICK_ADD);
    setActiveModal(type);
  };

  const handleQuickAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddForm.name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อที่ต้องการเพิ่ม");
      return;
    }

    setIsSubmitting(true);
    try {
      switch (activeModal) {
        case "brand":
          await createBrand({
            name: quickAddForm.name,
            code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "model":
          if (!formData.brand_id) throw new Error("Please select brand first");
          await createModel({
            brand_id: formData.brand_id,
            model_name: quickAddForm.name,
            model_code: quickAddForm.code || undefined,
            remark: quickAddForm.remark || undefined,
            is_active: quickAddForm.is_active,
          });
          break;
        case "gift":
          await createPrFreebie({
            freebie_code: quickAddForm.code || quickAddForm.name.slice(0, 20),
            freebie_name: quickAddForm.name,
            description: quickAddForm.remark || undefined,
            amount: quickAddForm.amount ? Number(quickAddForm.amount) : undefined,
            is_active: quickAddForm.is_active,
          });
          break;
      }

      Alert.success("เพิ่มข้อมูลสำเร็จ", `เพิ่มข้อมูล "${quickAddForm.name}" เรียบร้อยแล้ว`);
      setActiveModal(null);
    } catch (err) {
      console.error(err);
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถเพิ่มข้อมูลได้");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredBrands = brands.filter((b) => b.is_active !== false);
  const filteredModels = models.filter((m) => m.is_active !== false);
  const filteredFreebies = freebies.filter((f) => f.is_active !== false);
  const searchedFreebies = useMemo(() => {
    const term = giftSearchTerm.trim().toLowerCase();
    if (!term) return filteredFreebies;
    return filteredFreebies.filter(
      (f) =>
        f.freebie_name.toLowerCase().includes(term) ||
        (f.freebie_code?.toLowerCase().includes(term) ?? false),
    );
  }, [filteredFreebies, giftSearchTerm]);

  const toggleGiftDropdown = () => {
    setIsOpenGiftDropdown((prev) => {
      if (prev) setGiftSearchTerm("");
      return !prev;
    });
  };

  const toggleGiftSelection = (freebieId: number) => {
    const isSelected = formData.freebie_ids.includes(freebieId);
    const newIds = isSelected
      ? formData.freebie_ids.filter((id) => id !== freebieId)
      : [...formData.freebie_ids, freebieId];
    updateField("freebie_ids", newIds);
  };

  const getSelectedGiftsLabel = () => {
    if (formData.freebie_ids.length === 0) return "-- เลือกของแถม (ติ้กได้หลายชิ้น) --";
    if (formData.freebie_ids.length === 1) {
      return freebies.find((f) => f.freebie_id === formData.freebie_ids[0])?.freebie_name || "เลือกแล้ว 1 ชิ้น";
    }
    return `เลือกแล้ว ${formData.freebie_ids.length} ชิ้น`;
  };

  const getModalTitle = () => {
    switch (activeModal) {
      case "brand":
        return "เพิ่มแบรนด์ใหม่ (Brand)";
      case "model":
        return "เพิ่มรุ่นหลักใหม่ (Model)";
      case "gift":
        return "เพิ่มของแถมใหม่ (Freebie)";
      default:
        return "";
    }
  };

  const columns: ColumnDefinition<VehicleGiftSetupItem>[] = [
    { header: "แบรนด์", key: "brand_name" },
    { header: "รุ่นหลัก", key: "model_name" },
    { header: "ของแถม", key: "freebie_names" },
    {
      header: "จัดการ",
      align: "center",
      width: "120px",
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} onDelete={() => handleDelete(item.id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รถ+ของแถม"
        subtitle="กำหนดของแถมตามแบรนด์และรุ่นหลัก (1 แบรนด์มีของแถมได้หลายชิ้น)"
        icon={FaGift}
      />

      <FormSection
        id="form-section"
        className="overflow-visible"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        icon={FaGift}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FormInput
              type="select"
              label="แบรนด์ (Brand)"
              value={formData.brand_id || ""}
              onChange={(val) => {
                const id = Number(val);
                setFormData((prev) => ({
                  ...prev,
                  brand_id: id,
                  brand_name: brands.find((b) => b.id === id)?.name || "",
                  model_id: 0,
                  model_name: "",
                }));
              }}
              onAdd={() => openQuickAdd("brand")}
              options={[
                { label: "-- เลือกแบรนด์ --", value: "" },
                ...filteredBrands.map((b) => ({ label: b.name, value: b.id })),
              ]}
              required
            />

            <FormInput
              type="select"
              label="รุ่นหลัก (Model)"
              value={formData.model_id || ""}
              onChange={(val) => {
                const id = Number(val);
                setFormData((prev) => ({
                  ...prev,
                  model_id: id,
                  model_name: models.find((m) => m.id === id)?.name || "",
                }));
              }} 
              onAdd={() => openQuickAdd("model")}
              options={[
                {
                  label: formData.brand_id ? "-- เลือกรุ่นหลัก --" : "กรุณาเลือกแบรนด์ก่อน",
                  value: "",
                },
                ...filteredModels.map((m) => ({ label: m.name, value: m.id })),
              ]}
              disabled={!formData.brand_id}
              required
            />

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-gray-600 leading-tight">
                ของแถม (Freebie) <span className="text-red-500 ml-0.5">*</span>
              </label>
              <div className="flex gap-2 w-full">
                <div className="flex-1 relative z-10" ref={giftDropdownRef}>
                  <div
                    onClick={toggleGiftDropdown}
                    className="flex justify-between items-center w-full px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl cursor-pointer hover:border-gray-300 focus:outline-none min-h-[42px]"
                  >
                    <span className={formData.freebie_ids.length === 0 ? "text-gray-400" : "text-gray-900"}>
                      {getSelectedGiftsLabel()}
                    </span>
                    <FaChevronDown
                      className={`w-3 h-3 text-gray-500 transition-transform shrink-0 ${isOpenGiftDropdown ? "rotate-180" : ""}`}
                    />
                  </div>

                  {isOpenGiftDropdown && (
                    <div
                      className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-[100] max-h-72 flex flex-col overflow-hidden"
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <div className="p-2 border-b border-gray-100 shrink-0">
                        <input
                          type="text"
                          value={giftSearchTerm}
                          onChange={(e) => setGiftSearchTerm(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          placeholder="ค้นหาของแถม..."
                          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20"
                        />
                      </div>
                      <div className="overflow-y-auto p-1 py-1.5 max-h-52">
                        {searchedFreebies.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-gray-400 text-center">
                            {giftSearchTerm ? "ไม่พบของแถมที่ค้นหา" : "ไม่มีข้อมูลของแถม"}
                          </div>
                        ) : (
                          searchedFreebies.map((f) => {
                          const isChecked = formData.freebie_ids.includes(f.freebie_id);
                          return (
                            <label
                              key={f.freebie_id}
                              className="flex items-center gap-2.5 px-3 py-2 rounded text-sm hover:bg-slate-50 cursor-pointer select-none"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleGiftSelection(f.freebie_id)}
                                className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                              />
                              <span className={`font-medium ${isChecked ? "text-primary-600 font-semibold" : "text-gray-700"}`}>
                                {f.freebie_name}
                                {f.freebie_code ? ` (${f.freebie_code})` : ""}
                              </span>
                            </label>
                          );
                        })
                      )}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openQuickAdd("gift")}
                  className="shrink-0 bg-white hover:bg-primary-50 text-primary-500 border border-primary-200 hover:border-primary-500 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-sm flex items-center gap-1"
                >
                  <span>+ เพิ่ม</span>
                </button>
              </div>
            </div>
          </div>

          {formData.freebie_ids.length > 0 && (
            <div className="mt-4">
              <div className="bg-slate-50 rounded-xl border border-gray-100 p-4">
                <h3 className="text-xs font-bold text-gray-600 mb-3">รายการของแถมที่เลือก</h3>
                <div className="flex flex-wrap gap-2">
                  {formData.freebie_ids.map((id) => {
                    const gift = freebies.find((f) => f.freebie_id === id);
                    if (!gift) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-primary-200 text-primary-700 rounded-full text-xs font-semibold"
                      >
                        <FaGift className="w-3 h-3" />
                        {gift.freebie_name}
                        <button
                          type="button"
                          onClick={() => toggleGiftSelection(id)}
                          className="ml-1 text-primary-400 hover:text-red-500 transition-colors"
                          aria-label={`ลบ ${gift.freebie_name}`}
                        >
                          <FaXmark className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        <NotifySave editingId={editingId} onCancel={resetForm} onSubmit={handleSubmit} formData={formData} />
      </FormSection>

      <DashboardMainTable<VehicleGiftSetupItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaGift}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-stretch sm:items-center">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา แบรนด์, รุ่น, ของแถม..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มรายการใหม่" />
            )}
          </div>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: pagination.pageSize ?? 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />

      {activeModal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-neutralTrue-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md flex flex-col relative animate-in zoom-in-95 duration-200 max-h-[90vh]">
              <div className="flex items-center justify-between px-6 py-4 border-b border-neutralTrue-100 bg-neutralTrue-50 rounded-t-xl shrink-0">
                <h3 className="font-bold text-lg text-neutralTrue-800">{getModalTitle()}</h3>
                <button
                  onClick={() => setActiveModal(null)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutralTrue-200 text-neutralTrue-500 transition-colors"
                >
                  <FaXmark className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleQuickAddSubmit} className="flex flex-col flex-1 min-h-0">
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <FormInput
                    label="ชื่อ / รายละเอียด"
                    placeholder="กรอกชื่อที่ต้องการเพิ่ม..."
                    value={quickAddForm.name}
                    onChange={(val) => updateQuickAdd("name", String(val))}
                    required
                  />

                  <FormInput
                    label="รหัสโค้ด (Code)"
                    placeholder="กรอกรหัส (ไม่บังคับ)..."
                    value={quickAddForm.code}
                    onChange={(val) => updateQuickAdd("code", String(val))}
                  />

                  {activeModal === "gift" && (
                    <FormInput
                      label="มูลค่า (บาท)"
                      placeholder="0.00"
                      value={quickAddForm.amount}
                      onChange={(val) => updateQuickAdd("amount", String(val))}
                      type="number"
                    />
                  )}

                  <FormInput
                    label="หมายเหตุ (Remark)"
                    placeholder="กรอกหมายเหตุ (ไม่บังคับ)..."
                    value={quickAddForm.remark}
                    onChange={(val) => updateQuickAdd("remark", String(val))}
                  />

                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="isActiveQuickAdd"
                      checked={quickAddForm.is_active}
                      onChange={(e) => updateQuickAdd("is_active", e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                    />
                    <label htmlFor="isActiveQuickAdd" className="text-sm font-semibold text-gray-700 cursor-pointer">
                      เปิดใช้งานทันที (Active)
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 px-6 py-4 border-t border-neutralTrue-100 bg-neutralTrue-50 rounded-b-xl shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-4 py-2 text-sm font-bold text-neutralTrue-600 hover:bg-neutralTrue-100 rounded-lg transition-colors"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2 text-sm font-bold text-white bg-primary-500 hover:bg-primary-600 rounded-lg shadow-sm transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default VehicleGiftSetupWizard;
