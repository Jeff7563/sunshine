import { FaMoneyBillTrendUp } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { InlineCreateSelect } from "@/components/forms";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable, SectionTitle } from '@/components';
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model";
import { usePdProductColor } from "@/regionAPI/pd/pd_product_color";
import { usePdProductDesignStyle } from "@/regionAPI/pd/pd_product_design_style";
import { Alert } from "@/utils/sweetalert";
import type {
  StandardPriceChangeItem,
  StandardPriceChangeFormData,
} from "../types";

import type { ColumnDefinition } from "@/components";
import { DatePicker } from "@/components/forms";
import { useMemo, useState } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

const STANDARD_PRICE_CHANGE_INITIAL_FORM: StandardPriceChangeFormData = {
  brand_id: "",
  model_id: "",
  design_id: "",
  color_id: "",
  old_price: "",
  new_price: "",
  change_date:
    new Date().toISOString().split("T")[0] ??
    new Date().toISOString().split("T")[0] ??
    "",
  remark: "",
  is_active: true,
};

interface StandardPriceChangeProps {
  hideTable?: boolean;
  hideForm?: boolean;
  isWizard?: boolean;
}

const StandardPriceChange = ({
  hideTable,
  hideForm,
  isWizard = false,
}: StandardPriceChangeProps) => {
  // Hooks for master data
  const { data: brandData = [], createBrand } = usePdProductBrand();
  const { data: modelData = [], createModel } = usePdProductModel();
  const { data: colorData = [], createColor } = usePdProductColor();
  const { data: designData = [], createDesignStyle } = usePdProductDesignStyle();

  const brandOptions = useMemo(() => brandData.filter(b => b.is_active !== false).map(b => ({ value: b.id, label: b.name })), [brandData]);
  const modelOptions = useMemo(() => modelData.filter(m => m.is_active !== false).map(m => ({ value: m.id, label: m.name })), [modelData]);
  const colorOptions = useMemo(() => colorData.filter(c => c.is_active !== false).map(c => ({ value: c.id, label: c.name })), [colorData]);
  const designOptions = useMemo(() => designData.filter(d => d.is_active !== false).map(d => ({ value: d.id, label: d.name })), [designData]);

  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState({ name: "", remark: "", is_active: true });

  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [modelForm, setModelForm] = useState({ name: "", brand_id: 0, remark: "", is_active: true });

  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false);
  const [designForm, setDesignForm] = useState({ name: "", remark: "", is_active: true });

  const [isColorModalOpen, setIsColorModalOpen] = useState(false);
  const [colorForm, setColorForm] = useState({ name: "", remark: "", is_active: true });

  const handleBrandSubmit = async () => {
    if (!brandForm.name) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createBrand(brandForm as any);
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      updateField("brand_id", res.id);
      setIsBrandModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const handleModelSubmit = async () => {
    if (!modelForm.name || !modelForm.brand_id) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อและเลือกยี่ห้อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createModel({ model_name: modelForm.name, brand_id: modelForm.brand_id, remark: modelForm.remark, is_active: modelForm.is_active } as any);
      Alert.success("สำเร็จ", `เพิ่มรุ่น "${modelForm.name}" เรียบร้อยแล้ว`);
      updateField("model_id", res.id);
      setIsModelModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const handleDesignSubmit = async () => {
    if (!designForm.name) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createDesignStyle(designForm as any);
      Alert.success("สำเร็จ", `เพิ่มแบบ "${designForm.name}" เรียบร้อยแล้ว`);
      updateField("design_id", res.id);
      setIsDesignModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const handleColorSubmit = async () => {
    if (!colorForm.name) { Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อ"); return; }
    setIsSubmittingModal(true);
    try {
      const res = await createColor(colorForm as any);
      Alert.success("สำเร็จ", `เพิ่มสี "${colorForm.name}" เรียบร้อยแล้ว`);
      updateField("color_id", res.id);
      setIsColorModalOpen(false);
    } catch { Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้"); }
    finally { setIsSubmittingModal(false); }
  };

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<StandardPriceChangeItem, StandardPriceChangeFormData>({
    initialData: [],
    initialForm: STANDARD_PRICE_CHANGE_INITIAL_FORM,
    idField: "id",
    searchFields: [
      "id",
      "brand_id",
      "model_id",
      "design_id",
      "color_id",
      "old_price",
      "new_price",
      "remark",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      design_id: item.design_id,
      color_id: item.color_id,
      old_price: item.old_price || "",
      new_price: item.new_price || "",
      change_date:
        item.change_date ?? new Date().toISOString().split("T")[0] ?? "",
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      brand_id: Number(form.brand_id) || 0,
      model_id: Number(form.model_id) || 0,
      design_id: Number(form.design_id) || 0,
      color_id: Number(form.color_id) || 0,
      old_price: (form.old_price === "" ? 0 : form.old_price) as number,
      new_price: (form.new_price === "" ? 0 : form.new_price) as number,
      change_date: form.change_date,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (
        form.brand_id === "" ||
        form.model_id === "" ||
        form.design_id === "" ||
        form.color_id === ""
      ) {
        return "กรุณาเลือกยี่ห้อ, รุ่น, แบบ และสี";
      }
      if (form.new_price === "" || form.new_price <= 0) {
        return "กรุณาระบุราคาใหม่";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบการเปลี่ยนราคามาตรฐานนี้?",
    entityLabel: "การเปลี่ยนราคามาตรฐาน",
  });

  const columns: ColumnDefinition<StandardPriceChangeItem>[] = [
    {
      header: "ID",
      key: "id",
      width: "8%",
    },
    {
      header: "ยี่ห้อ",
      key: "brand_id",
      render: (item) => brandData.find(b => b.id === item.brand_id)?.name ?? item.brand_id,
      width: "18%",
    },
    {
      header: "รุ่น",
      key: "model_id",
      render: (item) => modelData.find(m => m.id === item.model_id)?.name ?? item.model_id,
      width: "18%",
    },
    {
      header: "แบบ",
      key: "design_id",
      render: (item) => designData.find(d => d.id === item.design_id)?.name ?? item.design_id,
      width: "15%",
    },
    {
      header: "สี",
      key: "color_id",
      render: (item) => colorData.find(c => c.id === item.color_id)?.name ?? item.color_id,
      width: "12%",
    },
    {
      header: "ราคาเดิม",
      key: "old_price",
      align: "right",
      render: (item) =>
        item.old_price ? item.old_price.toLocaleString("th-TH") : "-",
      width: "10%",
    },
    {
      header: "ราคาใหม่",
      key: "new_price",
      align: "right",
      render: (item) =>
        item.new_price ? item.new_price.toLocaleString("th-TH") : "-",
      width: "10%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "8%",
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
      width: "80px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="เปลี่ยนราคามาตรฐาน"
        icon={FaMoneyBillTrendUp}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลพื้นฐาน
            </SectionTitle>
            <div className={`grid gap-4 md:gap-6 ${isWizard ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'}`}>
              <InlineCreateSelect
                label="ยี่ห้อ"
                placeholder="เลือกยี่ห้อ..."
                options={brandOptions}
                value={formData.brand_id}
                onChange={(val) => updateField("brand_id", val as number)}
                onTriggerCreate={(name) => {
                  setBrandForm({ name, remark: "", is_active: true });
                  setIsBrandModalOpen(true);
                }}
                required
              />

              <InlineCreateSelect
                label="รุ่น"
                placeholder="เลือกรุ่น..."
                options={modelOptions}
                value={formData.model_id}
                onChange={(val) => updateField("model_id", val as number)}
                onTriggerCreate={(name) => {
                  if (!formData.brand_id) {
                    Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกยี่ห้อสินค้าก่อนเพิ่มรุ่น");
                    return;
                  }
                  setModelForm({ name, brand_id: Number(formData.brand_id), remark: "", is_active: true });
                  setIsModelModalOpen(true);
                }}
                required
              />

              <InlineCreateSelect
                label="แบบ"
                placeholder="เลือกแบบ..."
                options={designOptions}
                value={formData.design_id}
                onChange={(val) => updateField("design_id", val as number)}
                onTriggerCreate={(name) => {
                  setDesignForm({ name, remark: "", is_active: true });
                  setIsDesignModalOpen(true);
                }}
                required
              />

              <InlineCreateSelect
                label="สี"
                placeholder="เลือกสี..."
                options={colorOptions}
                value={formData.color_id}
                onChange={(val) => updateField("color_id", val as number)}
                onTriggerCreate={(name) => {
                  setColorForm({ name, remark: "", is_active: true });
                  setIsColorModalOpen(true);
                }}
                required
              />
            </div>
          </div>

          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลราคา
            </SectionTitle>
            <div className={`grid gap-4 md:gap-6 ${isWizard ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
              <FormInput
                label="ราคาเดิม"
                placeholder="ระบุราคาเดิม..."
                value={formData.old_price}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "old_price",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                type="number"
                allowDigitsOnly
              />

              <FormInput
                label="ราคาใหม่"
                placeholder="ระบุราคาใหม่..."
                value={formData.new_price}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField(
                    "new_price",
                    Number.isNaN(parsed) || value === "" ? "" : parsed,
                  );
                }}
                type="number"
                allowDigitsOnly
                required
              />

              <DatePicker
                label="วันที่เปลี่ยนราคา"
                value={formData.change_date}
                onChange={(value) => updateField("change_date", value as string)}
                required
              />
            </div>
          </div>

          <div>
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              หมายเหตุและสถานะ
            </SectionTitle>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end w-full max-w-2xl">
              <div className="md:col-span-2">
                <FormInput
                  label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                  placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับการเปลี่ยนราคา..."
                  value={formData.remark}
                  onChange={(v) => updateField("remark", v as string)}
                />
              </div>

              <div className="flex items-center h-11 w-max">
                <IsActive
                  value={formData.is_active ?? true}
                  onChange={(v) => updateField("is_active", v)}
                />
              </div>
            </div>
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<StandardPriceChangeItem>
          title="เปลี่ยนราคามาตรฐาน"
          subtitle="จัดการเปลี่ยนราคามาตรฐาน"
          icon={FaMoneyBillTrendUp}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา brand, model, design, color..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มรายการเปลี่ยนราคาใหม่"
                />
              )}
            </>
          }
          pagination={{
            currentPage: pagination.currentPage,
            totalItems: pagination.totalItems,
            pageSize: 10,
            onPageChange: (page) => pagination.setCurrentPage(page),
            onPageSizeChange: () => {},
            pageSizeOptions: [10, 20, 50],
          }}
        />
      )}

      {isBrandModalOpen && (
        <ModalFrame title="เพิ่มยี่ห้อใหม่" maxWidth="md" onClose={() => setIsBrandModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อยี่ห้อ" placeholder="กรอกชื่อ" value={brandForm.name} onChange={(v) => setBrandForm((p) => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={brandForm.remark} onChange={(v) => setBrandForm((p) => ({ ...p, remark: v as string }))} />
            <IsActive value={brandForm.is_active} onChange={(v) => setBrandForm((p) => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsBrandModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleBrandSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isModelModalOpen && (
        <ModalFrame title="เพิ่มรุ่นใหม่" maxWidth="md" onClose={() => setIsModelModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อรุ่น" placeholder="กรอกชื่อ" value={modelForm.name} onChange={(v) => setModelForm((p) => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={modelForm.remark} onChange={(v) => setModelForm((p) => ({ ...p, remark: v as string }))} />
            <IsActive value={modelForm.is_active} onChange={(v) => setModelForm((p) => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsModelModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleModelSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isDesignModalOpen && (
        <ModalFrame title="เพิ่มแบบใหม่" maxWidth="md" onClose={() => setIsDesignModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อแบบ" placeholder="กรอกชื่อ" value={designForm.name} onChange={(v) => setDesignForm((p) => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={designForm.remark} onChange={(v) => setDesignForm((p) => ({ ...p, remark: v as string }))} />
            <IsActive value={designForm.is_active} onChange={(v) => setDesignForm((p) => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsDesignModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleDesignSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isColorModalOpen && (
        <ModalFrame title="เพิ่มสีใหม่" maxWidth="md" onClose={() => setIsColorModalOpen(false)}>
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput label="ชื่อสี" placeholder="กรอกชื่อ" value={colorForm.name} onChange={(v) => setColorForm((p) => ({ ...p, name: v as string }))} required />
            <FormInput label="หมายเหตุ" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={colorForm.remark} onChange={(v) => setColorForm((p) => ({ ...p, remark: v as string }))} />
            <IsActive value={colorForm.is_active} onChange={(v) => setColorForm((p) => ({ ...p, is_active: v }))} />
            <div className="flex justify-end gap-3 pt-4">
              <button onClick={() => setIsColorModalOpen(false)} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">ยกเลิก</button>
              <button onClick={handleColorSubmit} disabled={isSubmittingModal} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg">บันทึก</button>
            </div>
          </div>
        </ModalFrame>
      )}

    </div>
  );
};

export default StandardPriceChange;
