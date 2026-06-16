import { FaMoneyBillTrendUp } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { InlineCreateSelect } from "@/components/forms";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable, SectionTitle } from '@/components';
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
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
import { useMemo } from "react";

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

  const brandOptions = useMemo(() => brandData.map(b => ({ value: b.id, label: b.name })), [brandData]);
  const modelOptions = useMemo(() => modelData.map(m => ({ value: m.id, label: m.name })), [modelData]);
  const colorOptions = useMemo(() => colorData.map(c => ({ value: c.id, label: c.name })), [colorData]);
  const designOptions = useMemo(() => designData.map(d => ({ value: d.id, label: d.name })), [designData]);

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
                onCreate={async (name) => {
                  const res = await createBrand({ name, remark: "", is_active: true });
                  Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${name}" เรียบร้อยแล้ว`);
                  return { id: res.id, name: res.name };
                }}
                required
              />

              <InlineCreateSelect
                label="รุ่น"
                placeholder="เลือกรุ่น..."
                options={modelOptions}
                value={formData.model_id}
                onChange={(val) => updateField("model_id", val as number)}
                onCreate={async (name) => {
                  if (!formData.brand_id) {
                    Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณาเลือกยี่ห้อสินค้าก่อนเพิ่มรุ่น");
                    throw new Error("Brand required");
                  }
                  const res = await createModel({ brand_id: Number(formData.brand_id), model_name: name, remark: "", is_active: true });
                  Alert.success("สำเร็จ", `เพิ่มรุ่น "${name}" เรียบร้อยแล้ว`);
                  return { id: res.id, name: res.name };
                }}
                required
              />

              <InlineCreateSelect
                label="แบบ"
                placeholder="เลือกแบบ..."
                options={designOptions}
                value={formData.design_id}
                onChange={(val) => updateField("design_id", val as number)}
                onCreate={async (name) => {
                  const res = await createDesignStyle({ name, remark: "", is_active: true });
                  Alert.success("สำเร็จ", `เพิ่มแบบ "${name}" เรียบร้อยแล้ว`);
                  return { id: res.id, name: res.name };
                }}
                required
              />

              <InlineCreateSelect
                label="สี"
                placeholder="เลือกสี..."
                options={colorOptions}
                value={formData.color_id}
                onChange={(val) => updateField("color_id", val as number)}
                onCreate={async (name) => {
                  const res = await createColor({ name, remark: "", is_active: true });
                  Alert.success("สำเร็จ", `เพิ่มสี "${name}" เรียบร้อยแล้ว`);
                  return { id: res.id, name: res.name };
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

          <SetupFormActions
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
    </div>
  );
};

export default StandardPriceChange;
