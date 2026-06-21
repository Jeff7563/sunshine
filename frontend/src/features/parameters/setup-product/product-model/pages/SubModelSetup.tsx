import { FaSitemap } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { InlineCreateSelect } from "@/components";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePdProductSubmodel } from "@/regionAPI/pd/pd_product_submodel/hook";
import type { PdProductTypeUpsertPayload } from "@/regionAPI/pd/pd_product_type/types";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import type { PdProductModelUpsertPayload } from "@/regionAPI/pd/pd_product_model/types";
import { useMemo, useEffect, useState } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

import type { PdProductSubmodelRecord, PdProductSubmodelFormData } from "@/regionAPI/pd/pd_product_submodel/types";

const INITIAL_SUB_MODEL_FORM: PdProductSubmodelFormData = {
  product_type_id: null,
  brand_id: null,
  submodel_name: "",
  model_id: 0,
  remark: "",
  is_active: true,
};

const SubModelSetup = () => {
  const { data: typeRows = [], createProductType } = usePdProductType();
  const { data: brandRows = [], createBrand } = usePdProductBrand();
  const { data: modelRows = [], createModel } = usePdProductModel();
  const { data: submodelData = [], createSubmodel, updateSubmodel, deleteSubmodel, refetch } = usePdProductSubmodel();

  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [isProductTypeModalOpen, setIsProductTypeModalOpen] = useState(false);
  const [productTypeForm, setProductTypeForm] = useState<PdProductTypeUpsertPayload>({
    name: "",
    remark: "",
    is_active: true,
  });

  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [brandForm, setBrandForm] = useState<PdProductBrandUpsertPayload>({
    name: "",
    product_type_id: null,
    remark: "",
    is_active: true,
  });

  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [modelForm, setModelForm] = useState<PdProductModelUpsertPayload>({
    model_name: "",
    brand_id: 0,
    remark: "",
    is_active: true,
  });

  const getModelDisplay = (modelId: number) => {
    if (!modelId) return "";
    const selected = modelRows.find((item) => item.id === modelId || item.id === modelId);
    if (!selected) return String(modelId);
    return `${selected.id || selected.id} - ${selected.name || selected.name}`;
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
  } = useSetupCrud<PdProductSubmodelRecord, PdProductSubmodelFormData>({
    initialData: submodelData,
    initialForm: INITIAL_SUB_MODEL_FORM,
    idField: "id",
    searchFields: ["id", "name", "model_id", "remark"],
    toFormData: (item) => {
      const parentModel = modelRows.find(m => m.id === item.model_id || m.id === item.model_id);
      const brandId = parentModel?.id ?? null;
      const productTypeId = brandRows.find(b => b.id === brandId)?.product_type_id ?? null;
      
      return {
        product_type_id: productTypeId,
        brand_id: brandId,
        submodel_name: item.name,
        model_id: item.model_id,
        remark: item.remark ?? "",
        is_active: item.is_active ?? true,
      };
    },
    toItem: (form, id) => ({
      id,
      name: form.submodel_name,
      model_id: form.model_id,
      model_name: modelRows.find((m) => m.id === form.model_id || m.id === form.model_id)
        ?.name,
      remark: form.remark,
      is_active: form.is_active,
    }),
    validate: (form) =>
      !form.submodel_name || !form.model_id
        ? "กรุณากรอกชื่อรุ่นย่อย และเลือกรุ่นหลัก"
        : null,
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้าย่อยนี้?",
    entityLabel: "รุ่นสินค้าย่อย",
    onSave: async (form, id) => {
      const payload = {
        model_id: form.model_id,
        submodel_name: form.submodel_name,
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

  const handleProductTypeSubmit = async () => {
    if (!productTypeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทสินค้า");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createProductType(productTypeForm);
      Alert.success("สำเร็จ", `เพิ่มประเภทสินค้า "${productTypeForm.name}" เรียบร้อยแล้ว`);
      updateField("product_type_id", res.category_id);
      updateField("brand_id", null);
      updateField("model_id", 0);
      setIsProductTypeModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลประเภทสินค้าได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleBrandSubmit = async () => {
    if (!brandForm.name || !brandForm.product_type_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อและเลือกประเภทสินค้า");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createBrand(brandForm);
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      updateField("brand_id", res.id);
      updateField("model_id", 0);
      setIsBrandModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลยี่ห้อได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleModelSubmit = async () => {
    if (!modelForm.model_name || !modelForm.brand_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createModel(modelForm);
      Alert.success("สำเร็จ", `เพิ่มรุ่นหลัก "${modelForm.model_name}" เรียบร้อยแล้ว`);
      updateField("model_id", res.id);
      setIsModelModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลรุ่นหลักได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const productTypeOptions = useMemo(() => 
    typeRows.filter(t => t.is_active !== false).map((t) => ({ value: t.category_id, label: t.category_name })),
  [typeRows]);

  const brandOptions = useMemo(() => {
    let filteredBrands = brandRows.filter(b => b.is_active !== false);
    if (formData.product_type_id) {
      filteredBrands = filteredBrands.filter(b => b.product_type_id === formData.product_type_id);
    }
    return filteredBrands.map((b) => ({ value: b.id, label: b.name }));
  }, [brandRows, formData.product_type_id]);

  const modelOptions = useMemo(() => {
    let filteredModels = modelRows.filter(m => m.is_active !== false);
    if (formData.brand_id) {
      filteredModels = filteredModels.filter(m => m.id === formData.brand_id);
    } else if (formData.product_type_id) {
      const validBrandIds = brandRows.filter(b => b.product_type_id === formData.product_type_id).map(b => b.id);
      filteredModels = filteredModels.filter(m => validBrandIds.includes(m.id));
    }
    return filteredModels.map(m => ({
      value: m.id || m.id,
      label: m.name || m.name
    }));
  }, [modelRows, formData.brand_id, formData.product_type_id, brandRows]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  const columns: ColumnDefinition<PdProductSubmodelRecord>[] = [
    { header: "รหัสรุ่นสินค้ารอง", key: "id", width: "14%" },
    { header: "ชื่อรุ่นสินค้าย่อย", key: "name" },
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
            onDelete={() => handleDelete(item.id)}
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
          <InlineCreateSelect
            label="ประเภทสินค้า"
            placeholder="เลือกหรือเพิ่มประเภทสินค้า..."
            options={productTypeOptions}
            value={formData.product_type_id}
            onChange={(v) => {
              updateField("product_type_id", v ? Number(v) : null);
              updateField("brand_id", null);
              updateField("model_id", 0);
            }}
            onTriggerCreate={(searchTerm) => {
              setProductTypeForm({
                name: searchTerm,
                remark: "",
                is_active: true,
              });
              setIsProductTypeModalOpen(true);
            }}
          />
          <InlineCreateSelect
            label="ยี่ห้อสินค้า"
            placeholder="เลือกหรือเพิ่มยี่ห้อ..."
            options={brandOptions}
            value={formData.brand_id}
            onChange={(v) => {
              updateField("brand_id", v ? Number(v) : null);
              updateField("model_id", 0);
            }}
            onTriggerCreate={(searchTerm) => {
              if (!formData.product_type_id) {
                Alert.warning("กรุณาเลือกประเภทสินค้าก่อน", "คุณต้องเลือกประเภทสินค้าก่อนที่จะเพิ่มยี่ห้อใหม่");
                return;
              }
              setBrandForm({
                name: searchTerm,
                product_type_id: formData.product_type_id,
                remark: "",
                is_active: true,
              });
              setIsBrandModalOpen(true);
            }}
          />

          <InlineCreateSelect
            label="รุ่นสินค้าหลัก"
            placeholder="เลือกหรือเพิ่มรุ่นหลัก..."
            options={modelOptions}
            value={formData.model_id}
            onChange={(val) => updateField("model_id", Number(val))}
            onTriggerCreate={(searchTerm) => {
              if (!formData.brand_id) {
                Alert.warning("กรุณาเลือกยี่ห้อสินค้าก่อน", "คุณต้องเลือกยี่ห้อสินค้าก่อนที่จะเพิ่มรุ่นใหม่");
                return;
              }
              setModelForm({
                model_name: searchTerm,
                brand_id: formData.brand_id,
                remark: "",
                is_active: true,
              });
              setIsModelModalOpen(true);
            }}
            required
          />

          <FormInput
            label="ชื่อรุ่นสินค้าย่อย"
            placeholder="เช่น CB150R Standard"
            value={formData.submodel_name}
            onChange={(v) => updateField("submodel_name", v as string)}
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

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

      <DashboardMainTable<PdProductSubmodelRecord>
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

      {isProductTypeModalOpen && (
        <ModalFrame
          title="เพิ่มประเภทสินค้าใหม่"
          maxWidth="md"
          onClose={() => setIsProductTypeModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อประเภทสินค้า"
              placeholder="กรอกชื่อประเภทสินค้า"
              value={productTypeForm.name}
              onChange={(v) => setProductTypeForm((prev) => ({ ...prev, name: v as string }))}
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={productTypeForm.remark || ""}
              onChange={(v) => setProductTypeForm((prev) => ({ ...prev, remark: v as string }))}
            />
            <IsActive
              value={productTypeForm.is_active ?? true}
              onChange={(v) => setProductTypeForm((prev) => ({ ...prev, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsProductTypeModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleProductTypeSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isBrandModalOpen && (
        <ModalFrame
          title="เพิ่มยี่ห้อใหม่"
          maxWidth="md"
          onClose={() => setIsBrandModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="กรอกชื่อยี่ห้อ"
              value={brandForm.name}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, name: v as string }))}
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={brandForm.remark || ""}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, remark: v as string }))}
            />
            <IsActive
              value={brandForm.is_active ?? true}
              onChange={(v) => setBrandForm((prev) => ({ ...prev, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsBrandModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleBrandSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isModelModalOpen && (
        <ModalFrame
          title="เพิ่มรุ่นสินค้าหลักใหม่"
          maxWidth="md"
          onClose={() => setIsModelModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อรุ่นหลัก"
              placeholder="กรอกชื่อรุ่นหลัก"
              value={modelForm.model_name}
              onChange={(v) => setModelForm((prev) => ({ ...prev, model_name: v as string }))}
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={modelForm.remark || ""}
              onChange={(v) => setModelForm((prev) => ({ ...prev, remark: v as string }))}
            />
            <IsActive
              value={modelForm.is_active ?? true}
              onChange={(v) => setModelForm((prev) => ({ ...prev, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsModelModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleModelSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default SubModelSetup;
