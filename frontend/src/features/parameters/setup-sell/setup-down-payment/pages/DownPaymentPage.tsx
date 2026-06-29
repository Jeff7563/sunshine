import { FaMoneyBillTransfer } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { DashboardMainTable } from "@/components";
import IsActive from "../../../shared/components/IsActive";
<<<<<<< HEAD
import { useEffect, useMemo, useState } from "react";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import { useSlDownPayment } from "@/regionAPI/sl/sl_down_payment";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
=======
import { useEffect } from "react";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import { useSlDownPayment } from "@/regionAPI/sl/sl_down_payment";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";

>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import SegmentedControl from "@/components/forms/SegmentedControl";
import InlineCreateSelect from "@/components/forms/InlineCreateSelect";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model";
import { Alert } from "@/utils/sweetalert";
import type {
  DownPaymentItem,
  DownPaymentFormData,
  DownPaymentSetupCategory,
} from "../types";
import type { ColumnDefinition } from "@/components";

const CONDITION_OPTIONS = [
  { label: "รถมือหนึ่ง", value: "brand_new" as const },
  { label: "รถมือสอง", value: "used" as const },
];

const SETUP_CATEGORY_OPTIONS = [
  { label: "ประเภทจัดงาน", value: "event" as const },
  { label: "โปรโมชัน", value: "promotion" as const },
];

const getConditionDisplay = (conditionType: string) => {
  const option = CONDITION_OPTIONS.find((opt) => opt.value === conditionType);
  return option?.label || "-";
};

const getSetupCategoryDisplay = (setupCategory: string) => {
  const option = SETUP_CATEGORY_OPTIONS.find(
    (opt) => opt.value === setupCategory,
  );
  return option?.label || "-";
};

const DownPaymentPage = () => {
<<<<<<< HEAD
  const { data: brandData = [], createBrand } = usePdProductBrand();
  const { data: allModels = [], createModel } = usePdProductModel();
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);
  const [brandForm, setBrandForm] = useState({
    name: "",
    remark: "",
    is_active: true,
  });
  const [modelForm, setModelForm] = useState({
    name: "",
    brand_id: 0,
    remark: "",
    is_active: true,
  });
=======
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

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
    setItems,
  } = useSetupCrud<DownPaymentItem, DownPaymentFormData>({
    initialData: [],
    initialForm: {
      brand_id: 0,
      model_id: 0,
      min_down_payment: "",
      setup_category: "event",
      condition_type: "brand_new",
      remark: "",
      is_active: true,
    },
    idField: "down_payment_id",
    searchFields: [
      "down_payment_id",
      "brand_id",
      "model_name",
      "min_down_payment",
      "setup_category",
      "condition_type",
      "remark",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      min_down_payment: item.min_down_payment,
      setup_category: item.setup_category || "event",
      condition_type: item.condition_type || "brand_new",
      remark: item.remark ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      down_payment_id: id,
      brand_id: form.brand_id,
      brand_name: brandData.find((b) => b.id === form.brand_id)?.name,
      model_id: form.model_id,
      model_name: allModels.find((m) => m.id === form.model_id)?.name,
      min_down_payment:
        form.min_down_payment === "" ? 0 : form.min_down_payment,
      setup_category: form.setup_category,
      setup_category_th: getSetupCategoryDisplay(form.setup_category),
      condition_type: form.condition_type,
      condition_type_th: getConditionDisplay(form.condition_type),
      remark: form.remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.brand_id || !form.model_id || !form.min_down_payment) {
        return "กรุณากรอกยี่ห้อรถ, รุ่นรถ และราคาเริ่มต้นของการดาวน์";
      }
      const amount = Number(form.min_down_payment);
      if (Number.isNaN(amount) || amount <= 0) {
        return "ราคาเริ่มต้นของการดาวน์ต้องมากกว่า 0";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบการตั้งค่าเงินดาวน์นี้?",
    entityLabel: "การตั้งค่าเงินดาวน์",
    onSave: async (form, id) => {
      const payload = {
        brand_id: form.brand_id,
        model_id: form.model_id,
        min_down_payment: Number(form.min_down_payment),
        setup_category: form.setup_category,
        condition_type: form.condition_type,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  const { data: brandModels = [] } = usePdProductModel(
    formData.brand_id || undefined,
  );

  const { data, loading, createData, updateData, deleteData } =
    useSlDownPayment();

  const brandOptions = useMemo(
    () =>
      brandData
        .filter((b) => b.is_active !== false)
        .map((b) => ({ value: b.id, label: b.name })),
    [brandData],
  );

  const modelOptions = useMemo(
    () =>
      brandModels
        .filter((m) => m.is_active !== false)
        .map((m) => ({ value: m.id, label: m.name })),
    [brandModels],
  );

  const getBrandDisplay = (brandId: number) => {
    if (!brandId) return "";
    const selected = brandData.find((item) => item.id === brandId);
    if (!selected) return String(brandId);
    return selected.name;
  };

  const getModelDisplay = (modelId: number) => {
    if (!modelId) return "";
    const selected = allModels.find((item) => item.id === modelId);
    if (!selected) return String(modelId);
    return selected.name;
  };

  const handleBrandSubmit = async () => {
    if (!brandForm.name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createBrand({
        name: brandForm.name,
        remark: brandForm.remark || undefined,
        is_active: brandForm.is_active,
      });
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      setFormData((prev) => ({
        ...prev,
        brand_id: res.id,
        model_id: 0,
      }));
      setIsBrandModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleModelSubmit = async () => {
    if (!modelForm.name.trim() || !modelForm.brand_id) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อรุ่นและเลือกยี่ห้อ");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createModel({
        brand_id: modelForm.brand_id,
        model_name: modelForm.name,
        remark: modelForm.remark || undefined,
        is_active: modelForm.is_active,
      });
      Alert.success("สำเร็จ", `เพิ่มรุ่น "${modelForm.name}" เรียบร้อยแล้ว`);
      updateField("model_id", res.id);
      setIsModelModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  useEffect(() => {
    if (data) {
      setItems(
        data.map((d) => ({
          id: d.id,
          down_payment_id: d.id,
          brand_id: d.brand_id,
          brand_name: brandData.find((b) => b.id === d.brand_id)?.name,
          model_id: d.model_id,
          model_name: allModels.find((m) => m.id === d.model_id)?.name,
          min_down_payment: d.min_down_payment,
          setup_category: (d.setup_category as DownPaymentSetupCategory) || "event",
          setup_category_th: getSetupCategoryDisplay(d.setup_category || "event"),
          condition_type: d.condition_type as DownPaymentFormData["condition_type"],
          condition_type_th: getConditionDisplay(d.condition_type),
          remark: d.remark,
          is_active: d.is_active,
          isActive: d.is_active,
        })),
      );
    }
  }, [data, setItems, brandData, allModels]);

  const columns: ColumnDefinition<DownPaymentItem>[] = [
    {
      header: "ID",
      key: "down_payment_id",
      width: "10%",
    },
    {
      header: "ประเภท",
      key: "setup_category",
      render: (item) => getSetupCategoryDisplay(item.setup_category),
    },
    {
      header: "ยี่ห้อรถ",
      key: "brand_name",
      render: (item) => getBrandDisplay(item.brand_id),
    },
    {
      header: "รุ่นรถ",
      key: "model_name",
      render: (item) => getModelDisplay(item.model_id),
    },
    {
      header: "เงื่อนไขรถ",
      key: "condition_type",
      render: (item) => getConditionDisplay(item.condition_type),
    },
    {
      header: "ราคาเริ่มต้นการดาวน์",
      key: "min_down_payment",
      align: "right",
      render: (item) => (
        <span className="font-semibold text-gray-800">
          {item.min_down_payment.toLocaleString("th-TH")}
        </span>
      ),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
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
      width: "120px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.down_payment_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup เงินดาวน์"
        icon={FaMoneyBillTransfer}
      />

      <FormSection
<<<<<<< HEAD
        id="form-section"
        className="overflow-visible"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start gap-4 sm:gap-8">
          <SegmentedControl
            label="ประเภทการตั้งค่า"
            options={SETUP_CATEGORY_OPTIONS}
            value={formData.setup_category}
            onChange={(value) =>
              updateField("setup_category", value as DownPaymentSetupCategory)
            }
            required
          />
          <SegmentedControl
            label="สภาพรถ"
            options={CONDITION_OPTIONS}
            value={formData.condition_type}
            onChange={(value) =>
              updateField("condition_type", value as "brand_new" | "used")
            }
            required
          />
        </div>
=======
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <LookupInput
              label="ยี่ห้อรถ"
              placeholder="เลือกยี่ห้อ..."
              value={formData.brand_id ? String(formData.brand_id) : ""}
              displayValue={getBrandDisplay(formData.brand_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("brand_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField(
                  "brand_id",
                  Number((item as BrandLookupItem).brand_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "brand_id", label: "Brand ID", width: "30%" },
                { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
              ]}
              lookupData={
                (brandLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
              }
              lookupTitle="เลือกยี่ห้อรถ"
              required
            />
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          <InlineCreateSelect
            label="ยี่ห้อรถ"
            placeholder="เลือกยี่ห้อ..."
            options={brandOptions}
            value={formData.brand_id || null}
            onChange={(val) => {
              const brandId = Number(val) || 0;
              setFormData((prev) => ({
                ...prev,
                brand_id: brandId,
                model_id: 0,
              }));
            }}
            onTriggerCreate={(name) => {
              setBrandForm({ name, remark: "", is_active: true });
              setIsBrandModalOpen(true);
            }}
            required
          />

          <InlineCreateSelect
            label="รุ่นรถ"
            placeholder={
              formData.brand_id ? "เลือกรุ่น..." : "กรุณาเลือกยี่ห้อก่อน"
            }
            options={modelOptions}
            value={formData.model_id || null}
            onChange={(val) => updateField("model_id", Number(val) || 0)}
            onTriggerCreate={(name) => {
              if (!formData.brand_id) {
                Alert.warning(
                  "ข้อมูลไม่ครบถ้วน",
                  "กรุณาเลือกยี่ห้อรถก่อนเพิ่มรุ่น",
                );
                return;
              }
              setModelForm({
                name,
                brand_id: formData.brand_id,
                remark: "",
                is_active: true,
              });
              setIsModelModalOpen(true);
            }}
            disabled={!formData.brand_id}
            required
          />

          <FormInput
            label="ราคาเริ่มต้นของการดาวน์"
            placeholder="เช่น 30000"
            value={formData.min_down_payment}
            onChange={(v) =>
              updateField(
                "min_down_payment",
                typeof v === "number" ? v : Number(v) || 0,
              )
            }
            type="number"
            required
          />
        </div>

        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v) => updateField("is_active", v)}
          />
        </div>

<<<<<<< HEAD
        <NotifySave
          editingId={editingId}
          onCancel={handleCancelForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>
=======
          <NotifySave
            editingId={editingId}
            onCancel={handleCancelForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50

      <DashboardMainTable<DownPaymentItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup เงินดาวน์"
        icon={FaMoneyBillTransfer}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
<<<<<<< HEAD
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหา ยี่ห้อ, รุ่น, เงินดาวน์..."
          />
=======
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา ยี่ห้อ, รุ่น, เงินดาวน์..."
            />
          </>
>>>>>>> 78c347498909230370b2ba1a48efd22eff6ffc50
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

      {isBrandModalOpen && (
        <ModalFrame
          title="เพิ่มยี่ห้อใหม่"
          maxWidth="md"
          onClose={() => setIsBrandModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อยี่ห้อ"
              placeholder="กรอกชื่อ"
              value={brandForm.name}
              onChange={(v) =>
                setBrandForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={brandForm.remark}
              onChange={(v) =>
                setBrandForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={brandForm.is_active}
              onChange={(v) => setBrandForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setIsBrandModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleBrandSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
              >
                บันทึก
              </button>
            </div>
          </div>
        </ModalFrame>
      )}

      {isModelModalOpen && (
        <ModalFrame
          title="เพิ่มรุ่นใหม่"
          maxWidth="md"
          onClose={() => setIsModelModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อรุ่น"
              placeholder="กรอกชื่อ"
              value={modelForm.name}
              onChange={(v) =>
                setModelForm((p) => ({ ...p, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={modelForm.remark}
              onChange={(v) =>
                setModelForm((p) => ({ ...p, remark: v as string }))
              }
            />
            <IsActive
              value={modelForm.is_active}
              onChange={(v) => setModelForm((p) => ({ ...p, is_active: v }))}
            />
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setIsModelModalOpen(false)}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleModelSubmit}
                disabled={isSubmittingModal}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg"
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

export default DownPaymentPage;
