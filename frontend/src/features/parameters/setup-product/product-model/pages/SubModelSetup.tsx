import { FaSitemap } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import { LookupInput } from "@/components";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { SubModelItem, SubModelFormData } from "../types";
import type { ColumnDefinition } from "@/components";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel/hook";
import { useMemo, useEffect } from "react";
const INITIAL_SUB_MODEL_FORM: SubModelFormData = {
  product_type_id: null,
  brand_id: null,
  sub_model_name: "",
  model_id: 0,
  remark: "",
  is_active: true,
};

const SubModelSetup = () => {
  const { data: typeRows = [] } = usePdProductType();
  const { data: brandRows = [] } = usePdProductBrand();
  const { data: modelRows = [] } = usePdProductModel();
  const { data: submodelData = [], createSubmodel, updateSubmodel, deleteSubmodel, refetch } = usePdProductSubmodel();

  const getModelDisplay = (modelId: number) => {
    if (!modelId) return "";
    const selected = modelRows.find((item) => item.id === modelId || item.model_id === modelId);
    if (!selected) return String(modelId);
    return `${selected.id || selected.model_id} - ${selected.name || selected.model_name}`;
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
  } = useSetupCrud<SubModelItem, SubModelFormData>({
    initialData: submodelData as any,
    initialForm: INITIAL_SUB_MODEL_FORM,
    idField: "sub_model_id",
    searchFields: ["sub_model_id", "sub_model_name", "model_id", "remark"],
    toFormData: (item) => ({
      sub_model_name: item.sub_model_name,
      model_id: item.model_id,
      remark: item.remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      sub_model_id: id,
      sub_model_name: form.sub_model_name,
      model_id: form.model_id,
      model_name: modelRows.find((m) => m.id === form.model_id || m.model_id === form.model_id)
        ?.name,
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) =>
      !form.sub_model_name || !form.model_id
        ? "กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก"
        : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?",
    entityLabel: "รุ่นสินค้าย่อย",
    onSave: async (form, id) => {
      const payload = {
        model_id: form.model_id,
        submodel_name: form.sub_model_name,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id) {
        await updateSubmodel(id, payload);
      } else {
        await createSubmodel(payload);
      }
    },
    onDelete: async (id) => {
      await deleteSubmodel(id);
    },
  });

  useEffect(() => {
    refetch();
  }, [refetch]);

  const productTypeOptions = useMemo(() => 
    [{ value: "", label: "-- เลือกประเภทสินค้า --" }, ...typeRows.map((t) => ({ value: t.category_id, label: t.category_name }))],
  [typeRows]);

  const brandOptions = useMemo(() => {
    let filteredBrands = brandRows;
    if (formData.product_type_id) {
      filteredBrands = filteredBrands.filter(b => b.product_type_id === formData.product_type_id);
    }
    return [
      { value: "", label: "-- เลือกยี่ห้อ --" },
      ...filteredBrands.map((b) => ({ value: b.id, label: b.name }))
    ];
  }, [brandRows, formData.product_type_id]);

  const filteredModelLookupData = useMemo(() => {
    let filteredModels = modelRows;
    if (formData.brand_id) {
      filteredModels = filteredModels.filter(m => m.brand_id === formData.brand_id);
    } else if (formData.product_type_id) {
      // If brand is not selected but product_type is, show models for any brand of that product type
      const validBrandIds = brandRows.filter(b => b.product_type_id === formData.product_type_id).map(b => b.id);
      filteredModels = filteredModels.filter(m => validBrandIds.includes(m.brand_id));
    }
    return filteredModels.map(m => ({
        model_id: m.id || m.model_id,
        model_name: m.name || m.model_name
    }));
  }, [modelRows, formData.brand_id, formData.product_type_id, brandRows]);

  const columns: ColumnDefinition<SubModelItem>[] = [
    { header: "รหัสรุ่นสินค้ารอง", key: "sub_model_id", width: "14%" },
    { header: "ชื่อรุ่นสินค้าย่อย", key: "sub_model_name" },
    {
      header: "รุ่นสินค้าหลัก",
      key: "model_id",
      render: (item) => getModelDisplay(item.model_id),
    },
    { header: "หมายเหตุ", key: "remark", render: (item) => item.remark || "-" },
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
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.sub_model_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รุ่นสินค้าย่อย"
        subtitle="จัดการข้อมูลรุ่นสินค้าย่อยที่ใช้ในระบบ"
        icon={FaSitemap}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FormInput
            type="select"
            label="ประเภทสินค้า"
            options={productTypeOptions}
            value={formData.product_type_id || ""}
            onChange={(v) => {
              updateField("product_type_id", v ? Number(v) : null);
              updateField("brand_id", null);
              updateField("model_id", 0);
            }}
          />
          <FormInput
            type="select"
            label="ยี่ห้อสินค้า"
            options={brandOptions}
            value={formData.brand_id || ""}
            onChange={(v) => {
              updateField("brand_id", v ? Number(v) : null);
              updateField("model_id", 0);
            }}
          />

          <LookupInput
            label="รุ่นสินค้าหลัก"
            placeholder="เลือกรุ่นสินค้าหลัก..."
            required
            value={formData.model_id ? String(formData.model_id) : ""}
            displayValue={getModelDisplay(formData.model_id)}
            onChange={(value) => {
              const parsed = Number(value);
              updateField("model_id", Number.isNaN(parsed) ? 0 : parsed);
            }}
            onSelect={(item) =>
              updateField("model_id", Number(item.model_id ?? 0))
            }
            lookupColumns={[
              { key: "model_id", label: "Model ID", width: "25%" },
              { key: "model_name", label: "Model Name", width: "45%" },
            ]}
            lookupData={
              filteredModelLookupData as unknown as Record<string, unknown>[]
            }
            lookupTitle="เลือกรุ่นสินค้าหลัก"
          />

          <FormInput
            label="ชื่อรุ่นสินค้าย่อย"
            placeholder="เช่น CB150R Standard"
            value={formData.sub_model_name}
            onChange={(v) => updateField("sub_model_name", v as string)}
            required
          />

          <div>
            <FormInput
              label="หมายเหตุ / รายละเอียดเพิ่มเติม"
              placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้าย่อยนี้..."
              value={formData.remark}
              onChange={(v) => updateField("remark", v as string)}
            />
          </div>
        </div>

        <div className="mt-4">
          <IsActive
            value={formData.is_active ?? true}
            onChange={(v) => updateField("is_active", v)}
          />
        </div>

        <SetupFormActions
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable<any>
        title="รุ่นสินค้าย่อย"
        subtitle="รุ่นสินค้าย่อย"
        icon={FaSitemap}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา sub_model_id, ชื่อรุ่นย่อย, model_id..."
            />
            {editingId !== null && (
              <SetupAddButton
                onClick={resetForm}
                label="เพิ่มรุ่นสินค้าย่อยใหม่"
              />
            )}
          </>
        }
        pagination={{
          currentPage: pagination.currentPage,
          totalItems: pagination.totalItems,
          pageSize: 10,
          onPageChange: pagination.setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default SubModelSetup;
