import { FaMoneyBillTransfer } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput, DashboardMainTable } from "@/components";
import IsActive from "../../../shared/components/IsActive";
import { useEffect, useState } from "react";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import { useSlDownPayment } from "@/regionAPI/sl/sl_down_payment";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { DownPaymentItem, DownPaymentFormData } from "../types";
import type { ColumnDefinition } from "@/components";

type BrandLookupItem = {
  brand_id: number;
  brand_name: string;
};

type ModelLookupItem = {
  model_id: number;
  model_name: string;
};

const brandLookupData: BrandLookupItem[] = [];
const modelLookupData: ModelLookupItem[] = [];

const CONDITION_OPTIONS = [
  { label: "รถมือหนึ่ง", value: "brand_new" as const },
  { label: "รถมือสอง", value: "used" as const },
];

const getConditionDisplay = (conditionType: string) => {
  const option = CONDITION_OPTIONS.find((opt) => opt.value === conditionType);
  return option?.label || "-";
};

const getBrandDisplay = (brandId: number) => {
  if (!brandId) return "";
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return `${selected.brand_id} - ${selected.brand_name}`;
};

const getModelDisplay = (modelId: number) => {
  if (!modelId) return "";
  const selected = modelLookupData.find((item) => item.model_id === modelId);
  if (!selected) return String(modelId);
  return `${selected.model_id} - ${selected.model_name}`;
};

const DownPaymentPage = () => {
  const [showForm, setShowForm] = useState(false);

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
    setItems,
  } = useSetupCrud<DownPaymentItem, DownPaymentFormData>({
    initialData: [],
    initialForm: {
      brand_id: 0,
      model_id: 0,
      min_down_payment: "",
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
      "condition_type",
      "remark",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      min_down_payment: item.min_down_payment,
      condition_type: item.condition_type || "brand_new",
      remark: item.remark ?? "",
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      down_payment_id: id,
      brand_id: form.brand_id,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)
        ?.brand_name,
      model_id: form.model_id,
      model_name: modelLookupData.find((m) => m.model_id === form.model_id)
        ?.model_name,
      min_down_payment:
        form.min_down_payment === "" ? 0 : form.min_down_payment,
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
        condition_type: form.condition_type,
        remark: form.remark,
        is_active: form.is_active,
      };
      if (id !== null) {
        await updateData(id, payload);
      } else {
        await createData(payload);
      }
      setShowForm(false);
    },
    onDelete: async (id) => {
      await deleteData(id);
    },
  });

  const { data, loading, createData, updateData, deleteData } = useSlDownPayment();

  // Sync data from API into useSetupCrud
  useEffect(() => {
    if (data) {
      setItems(
        data.map((d) => ({
          id: d.id,
          down_payment_id: d.id,
          brand_id: d.brand_id,
          brand_name: brandLookupData.find((b) => b.brand_id === d.brand_id)?.brand_name,
          model_id: d.model_id,
          model_name: modelLookupData.find((m) => m.model_id === d.model_id)?.model_name,
          min_down_payment: d.min_down_payment,
          condition_type: d.condition_type as any,
          condition_type_th: getConditionDisplay(d.condition_type),
          remark: d.remark,
          is_active: d.is_active,
          isActive: d.is_active,
        }))
      );
    }
  }, [data, setItems]);

  const columns: ColumnDefinition<DownPaymentItem>[] = [
    {
      header: "ID",
      key: "down_payment_id",
      width: "10%",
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
            onEdit={() => {
              handleEdit(item);
              setShowForm(true);
            }}
            onDelete={() => handleDelete(item.down_payment_id)}
          />
        </div>
      ),
    },
  ];

  const handleCancelForm = () => {
    resetForm();
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup เงินดาวน์"
        icon={FaMoneyBillTransfer}
      />

      {(showForm || editingId !== null) && (
        <FormSection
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

            <LookupInput
              label="รุ่นรถ"
              placeholder="เลือกรุ่น..."
              value={formData.model_id ? String(formData.model_id) : ""}
              displayValue={getModelDisplay(formData.model_id)}
              onChange={(value) => {
                const parsed = Number(value);
                updateField("model_id", Number.isNaN(parsed) ? 0 : parsed);
              }}
              onSelect={(item) =>
                updateField(
                  "model_id",
                  Number((item as ModelLookupItem).model_id ?? 0),
                )
              }
              lookupColumns={[
                { key: "model_id", label: "Model ID", width: "30%" },
                { key: "model_name", label: "ชื่อรุ่น", width: "70%" },
              ]}
              lookupData={
                (modelLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
              }
              lookupTitle="เลือกรุ่นรถ"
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

            <SegmentedControl
              label="เงื่อนไขรถ"
              options={CONDITION_OPTIONS}
              value={formData.condition_type}
              onChange={(value) =>
                updateField("condition_type", value as "brand_new" | "used")
              }
              required
            />
          </div>

          <div className="mt-4">
            <IsActive
              value={formData.is_active}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={handleCancelForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      <DashboardMainTable<DownPaymentItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="Setup เงินดาวน์"
        icon={FaMoneyBillTransfer}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา ยี่ห้อ, รุ่น, เงินดาวน์..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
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
    </div>
  );
};

export default DownPaymentPage;
