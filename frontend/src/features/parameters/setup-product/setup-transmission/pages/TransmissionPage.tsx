import { FaCar } from "react-icons/fa6";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { DashboardMainTable, InlineCreateSelect } from "@/components";
import SegmentedControl from "@/components/forms/SegmentedControl";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { useSetupCrud } from "../../shared/hooks/useSetupCrud";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { Alert } from "../../../../../utils/sweetalert";
import { useMemo, useState } from "react";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import FormInput from "@/features/parameters/shared/components/FormInput";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import type { PdProductModelUpsertPayload } from "@/regionAPI/pd/pd_product_model/types";

// ─── Types ─────────────────────────────────────────────────────────────

export interface TransmissionItem {
  id?: number;
  transmission_id: number;
  brand_id: number;
  brand_name?: string;
  model_id: number;
  model_name?: string;
  transmission_type: "manual" | "automatic";
  is_active: boolean;
}

export interface TransmissionFormData {
  brand_id: number;
  model_id: number;
  transmission_type: "manual" | "automatic";
  is_active: boolean;
}

// ─── Initial Form Data ───────────────────────────────────────────────────

const TRANSMISSION_INITIAL_FORM: TransmissionFormData = {
  brand_id: 0,
  model_id: 0,
  transmission_type: "manual",
  is_active: true,
};

// ─── Mock Data (Replace with API) ───────────────────────────────────────

const initialData: TransmissionItem[] = [
  {
    transmission_id: 1,
    brand_id: 1,
    brand_name: "HONDA",
    model_id: 1,
    model_name: "Click125i",
    transmission_type: "automatic",
    is_active: true,
  },
  {
    transmission_id: 2,
    brand_id: 2,
    brand_name: "YAMAHA",
    model_id: 3,
    model_name: "NMAX155",
    transmission_type: "automatic",
    is_active: true,
  },
];

// ─── Helper Functions ───────────────────────────────────────────────────

const getTransmissionTypeDisplay = (type: "manual" | "automatic") => {
  return type === "manual" ? "เกียร์" : "ออโต้";
};

// ─── Component ──────────────────────────────────────────────────────────

interface TransmissionPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const TransmissionPage = ({ hideTable = false, hideForm = false }: TransmissionPageProps) => {
  const { data: brandRows = [], createBrand } = usePdProductBrand();
  const { data: modelRows = [], createModel } = usePdProductModel();

  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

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

  // 1. First, initialize the CRUD hook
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
  } = useSetupCrud<TransmissionItem, TransmissionFormData>({
    initialData,
    initialForm: TRANSMISSION_INITIAL_FORM,
    idField: "transmission_id",
    searchFields: [
      "brand_id",
      "brand_name",
      "model_id",
      "model_name",
      "transmission_type",
    ],
    toFormData: (item) => ({
      brand_id: item.brand_id,
      model_id: item.model_id,
      transmission_type: item.transmission_type,
      is_active: item.is_active,
    }),
    toItem: (form, id) => {
      const brand = brandRows.find(b => b.id === form.brand_id);
      const model = modelRows.find(m => m.id === form.model_id);
      return {
        transmission_id: id,
        brand_id: form.brand_id,
        brand_name: brand?.name,
        model_id: form.model_id,
        model_name: model?.name,
        transmission_type: form.transmission_type,
        is_active: form.is_active,
      };
    },
    validate: (form) => {
      if (!form.brand_id || !form.model_id)
        return "กรุณาเลือกยี่ห้อรถและรุ่นรถ";
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบข้อมูลระบบเกียร์/ออโต้นี้?",
    entityLabel: "ข้อมูลระบบเกียร์/ออโต้",
  });

  // 2. Then, define handlers that use updateField
  const handleBrandSubmit = async () => {
    if (!brandForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อยี่ห้อ");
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

  // 3. Define memoized options that use formData
  const brandOptions = useMemo(() => 
    brandRows.filter(b => b.is_active !== false).map(b => ({ value: b.id, label: b.name })),
  [brandRows]);

  const modelOptions = useMemo(() => {
    let filteredModels = modelRows.filter(m => m.is_active !== false);
    if (formData.brand_id) {
      filteredModels = filteredModels.filter(m => m.id === formData.brand_id);
    }
    return filteredModels.map(m => ({ value: m.id , label: m.name  }));
  }, [modelRows, formData.brand_id]);

  const columns: ColumnDefinition<TransmissionItem>[] = [
    {
      header: "รหัส",
      key: "transmission_id",
      width: "10%",
    },
    {
      header: "ยี่ห้อรถ",
      key: "brand_name",
      width: "25%",
      render: (item) => item.brand_name || "-",
    },
    {
      header: "รุ่นรถ",
      key: "model_name",
      width: "30%",
      render: (item) => item.model_name || "-",
    },
    {
      header: "ประเภทระบบ",
      key: "transmission_type",
      width: "20%",
      render: (item) => getTransmissionTypeDisplay(item.transmission_type),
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
      width: "80px",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.transmission_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ตั้งค่าระบบเกียร์/ออโต้"
        icon={FaCar}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InlineCreateSelect
              label="ยี่ห้อรถ"
              placeholder="เลือกยี่ห้อรถ..."
              options={brandOptions}
              value={formData.brand_id}
              onChange={(v) => {
                updateField("brand_id", Number(v));
                updateField("model_id", 0);
              }}
              onTriggerCreate={(searchTerm) => {
                setBrandForm({
                  name: searchTerm,
                  product_type_id: null,
                  remark: "",
                  is_active: true,
                });
                setIsBrandModalOpen(true);
              }}
              required
            />

            <InlineCreateSelect
              label="รุ่นรถ"
              placeholder="เลือกรุ่นรถ..."
              options={modelOptions}
              value={formData.model_id}
              onChange={(v) => updateField("model_id", Number(v))}
              onTriggerCreate={(searchTerm) => {
                if (!formData.brand_id) {
                  Alert.warning("กรุณาเลือกยี่ห้อรถก่อน", "คุณต้องเลือกยี่ห้อรถก่อนที่จะเพิ่มรุ่นรถใหม่");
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

            <SegmentedControl
              label="ประเภทระบบเกียร์"
              options={[
                { label: "เกียร์ (Manual)", value: "manual" },
                { label: "ออโต้ (Automatic)", value: "automatic" },
              ]}
              value={formData.transmission_type}
              onChange={(value) =>
                updateField(
                  "transmission_type",
                  value as "manual" | "automatic",
                )
              }
              required
            />

            <div className="mt-4">
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<TransmissionItem>
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle="ตั้งค่าระบบเกียร์/ออโต้"
          icon={FaCar}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหายี่ห้อ, รุ่น..."
              />
              {editingId !== null && (
                <SetupAddButton onClick={resetForm} label="เพิ่มระบบเกียร์ใหม่" />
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
        <ModalFrame
          title="เพิ่มยี่ห้อรถใหม่"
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
          title="เพิ่มรุ่นรถใหม่"
          maxWidth="md"
          onClose={() => setIsModelModalOpen(false)}
        >
          <div className="w-full max-w-md mx-auto space-y-5">
            <FormInput
              label="ชื่อรุ่นรถ"
              placeholder="กรอกชื่อรุ่นรถ"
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

export default TransmissionPage;
