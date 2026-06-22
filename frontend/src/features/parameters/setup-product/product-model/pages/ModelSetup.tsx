import { FaSitemap } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { InlineCreateSelect } from "@/components";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useEffect, useMemo, useState } from "react";
import { Alert } from "../../../../../utils/sweetalert";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import type { ColumnDefinition } from "@/components";
import { usePagination } from "../../../../../shared";
import { filterItems } from "../../../shared/utils/filterUtils";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductType } from "@/regionAPI/pd/pd_product_type/hook";
import type { PdProductTypeUpsertPayload } from "@/regionAPI/pd/pd_product_type/types";
import type { PdProductBrandUpsertPayload } from "@/regionAPI/pd/pd_product_brand/types";
import type {
  PdProductModelRecord,
  PdProductModelUpsertPayload,
} from "@/regionAPI/pd/pd_product_model/types";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import type { ModelFormData } from "../types";

const MODEL_INITIAL_FORM: ModelFormData = {
  product_type_id: null,
  model_name: "",
  secondary_model_name: "",
  brand_id: 0,
  remark: "",
  model_year: new Date().getFullYear(),
  is_active: true,
};

interface ModelSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ModelSetup = ({
  hideTable = false,
  hideForm = false,
}: ModelSetupProps) => {
  const { data: typeRows = [], createProductType } = usePdProductType();
  const { data: brandRows = [], createBrand } = usePdProductBrand();
  const [formData, setFormData] = useState<ModelFormData>(MODEL_INITIAL_FORM);
  const [isSubmittingModal, setIsSubmittingModal] = useState(false);

  const [isProductTypeModalOpen, setIsProductTypeModalOpen] = useState(false);
  const [productTypeForm, setProductTypeForm] =
    useState<PdProductTypeUpsertPayload>({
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

  const handleProductTypeSubmit = async () => {
    if (!productTypeForm.name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทสินค้า");
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createProductType(productTypeForm);
      Alert.success(
        "สำเร็จ",
        `เพิ่มประเภทสินค้า "${productTypeForm.name}" เรียบร้อยแล้ว`,
      );
      updateField("product_type_id", res.category_id);
      updateField("brand_id", 0);
      setIsProductTypeModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลประเภทสินค้าได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const handleBrandSubmit = async () => {
    if (!brandForm.name || !brandForm.product_type_id) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกชื่อยี่ห้อและเลือกประเภทสินค้า",
      );
      return;
    }
    setIsSubmittingModal(true);
    try {
      const res = await createBrand(brandForm);
      Alert.success("สำเร็จ", `เพิ่มยี่ห้อ "${brandForm.name}" เรียบร้อยแล้ว`);
      updateField("brand_id", res.id);
      setIsBrandModalOpen(false);
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลยี่ห้อได้");
    } finally {
      setIsSubmittingModal(false);
    }
  };

  const productTypeOptions = useMemo(
    () =>
      typeRows.filter((t) => t.is_active !== false).map((t) => ({ value: t.category_id, label: t.category_name })),
    [typeRows],
  );

  const brandOptions = useMemo(() => {
    let filteredBrands = brandRows.filter((b) => b.is_active !== false);
    if (formData.product_type_id) {
      filteredBrands = filteredBrands.filter(
        (b) => b.product_type_id === formData.product_type_id,
      );
    }
    return filteredBrands.map((b) => ({ value: b.id, label: b.name }));
  }, [brandRows, formData.product_type_id]);

  const getBrandDisplay = (brandId: number) => {
    if (!brandId) return "";
    const selected = brandRows.find((item) => item.id === brandId);
    if (!selected) return String(brandId);
    return ` ${selected.name}`;
  };

  const {
    data: apiData,
    error,
    refetch,
    createModel,
    updateModel,
    deleteModel,
  } = usePdProductModel();



  const [items, setItems] = useState<PdProductModelRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const updateField = <K extends keyof ModelFormData>(
    key: K,
    value: ModelFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    setItems(apiData);
  }, [apiData]);

  useEffect(() => {
    if (error) Alert.error("เกิดข้อผิดพลาด", error);
  }, [error]);

  const filteredItems = useMemo(() => {
    const searched = filterItems({
      items,
      searchTerm,
      searchFields: [
        "id" as any,
        "name" as any,
        "brand_id" as any,
        "remark" as any,
        "model_year" as any,
      ],
    });
    return searched as any;
  }, [items, searchTerm]);

  const pagination = usePagination({
    items: filteredItems as any,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const resetForm = () => {
    setFormData(MODEL_INITIAL_FORM);
    setEditingId(null);
  };

  const handleEdit = (item: PdProductModelRecord) => {
    const anyItem = item as any;
    const modelId = anyItem.id;
    setEditingId(modelId);

    const modelBrand = brandRows.find((b) => b.id === anyItem.brand_id);

    setFormData({
      product_type_id: modelBrand?.product_type_id ?? null,
      model_name: anyItem.name ?? "",
      secondary_model_name:
        anyItem.secondary_model_name ?? anyItem.secondaryModelName ?? "",
      brand_id: anyItem.brand_id ?? 0,
      remark: anyItem.remark ?? "",
      model_year: anyItem.model_year ?? new Date().getFullYear(),
      is_active: anyItem.is_active ?? anyItem.isActive ?? true,
    });
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบรุ่นสินค้านี้?",
      "ยืนยันการลบ",
    ).then((result) => {
      if (!result.isConfirmed) return;
      deleteModel(id)
        .then(() => {
          resetForm();
          refetch();
          Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
        })
        .catch(() =>
          Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถลบข้อมูลรุ่นสินค้าได้"),
        );
    });
  };

  const validate = (form: ModelFormData) => {
    if (!form.model_name || !form.brand_id)
      return "กรุณากรอกชื่อรุ่นหลักและเลือกยี่ห้อสินค้า";
    return null;
  };

  const handleSubmit = async () => {
    const errorMsg = validate(formData);
    if (errorMsg) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", errorMsg);
      return;
    }

    const payload: PdProductModelUpsertPayload = {
      brand_id: Number(formData.brand_id),
      model_name: formData.model_name,
      remark: formData.remark || undefined,
      is_active: formData.is_active,
    };

    try {
      if (editingId !== null) {
        await updateModel(editingId, payload);
        Alert.success("อัพเดตสำเร็จ", "ข้อมูลรุ่นสินค้าถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createModel(payload);
        Alert.success("บันทึกสำเร็จ", "ข้อมูลรุ่นสินค้าถูกบันทึกเรียบร้อยแล้ว");
      }
      await refetch();
      resetForm();
    } catch {
      Alert.error("เกิดข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลรุ่นสินค้าได้");
    }
  };

  const columns: ColumnDefinition<any>[] = [
    {
      header: "รหัสรุ่นหลัก",
      key: "model_id",
      width: "12%",
      render: (item) => item.model_id ?? item.id ?? "-",
    },
    {
      header: "ชื่อรุ่นหลัก",
      key: "model_name",
      render: (item) => item.model_name ?? item.name ?? "-",
    },
    {
      header: "ชื่อรุ่นรอง",
      key: "secondary_model_name",
      render: (item) =>
        item.secondary_model_name ?? item.secondaryModelName ?? "-",
    },
    {
      header: "รหัสยี่ห้อสินค้า",
      key: "brand_id",
      render: (item) => getBrandDisplay(item.brand_id ?? ""),
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark ?? "-",
    },
    {
      header: "รุ่นปี",
      key: "model_year",
      render: (item) => item.model_year ?? "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive) !== false
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive) !== false ? "เปิด" : "ปิด"}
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
            onDelete={() => handleDelete(item.model_id ?? item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รุ่นสินค้าหลัก"
        subtitle="จัดการข้อมูลรุ่นสินค้าหลักที่ใช้ในระบบ"
        icon={FaSitemap}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <InlineCreateSelect
              label="ประเภทสินค้า"
              placeholder="เลือกหรือเพิ่มประเภทสินค้า..."
              options={productTypeOptions}
              value={formData.product_type_id}
              onChange={(v) => {
                updateField("product_type_id", v ? Number(v) : null);
                updateField("brand_id", 0); // reset brand when product type changes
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
              onChange={(val) => updateField("brand_id", Number(val))}
              onTriggerCreate={(searchTerm) => {
                if (!formData.product_type_id) {
                  Alert.warning(
                    "กรุณาเลือกประเภทสินค้าก่อน",
                    "คุณต้องเลือกประเภทสินค้าก่อนที่จะเพิ่มยี่ห้อใหม่",
                  );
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
              required
            />

            <FormInput
              label="ชื่อรุ่นหลัก"
              placeholder="เช่น CB150R"
              value={formData.model_name}
              onChange={(v) => updateField("model_name", v as string)}
              required
            />

            <FormInput
              label="ชื่อรุ่นรอง"
              placeholder="เช่น CB150R Streetfire"
              value={formData.secondary_model_name}
              onChange={(v) => updateField("secondary_model_name", v as string)}
            />

            <FormInput
              label="รุ่นปี"
              placeholder="เช่น 2024"
              value={String(formData.model_year ?? "")}
              onChange={(value) => {
                const parsed = Number(value);
                updateField(
                  "model_year",
                  Number.isNaN(parsed) ? new Date().getFullYear() : parsed,
                );
              }}
            />

            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับรุ่นสินค้านี้..."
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
      )}

      {!hideTable && (
        <DashboardMainTable<any>
          title="รุ่นสินค้าหลัก"
          subtitle="จัดการข้อมูลรุ่นสินค้าหลักที่ใช้ในระบบ"
          icon={FaSitemap}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา model_id, model_name, brand_id..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มรุ่นสินค้าหลักใหม่"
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
              onChange={(v) =>
                setProductTypeForm((prev) => ({ ...prev, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={productTypeForm.remark || ""}
              onChange={(v) =>
                setProductTypeForm((prev) => ({ ...prev, remark: v as string }))
              }
            />
            <IsActive
              value={productTypeForm.is_active ?? true}
              onChange={(v) =>
                setProductTypeForm((prev) => ({ ...prev, is_active: v }))
              }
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
              onChange={(v) =>
                setBrandForm((prev) => ({ ...prev, name: v as string }))
              }
              required
            />
            <FormInput
              label="หมายเหตุ"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={brandForm.remark || ""}
              onChange={(v) =>
                setBrandForm((prev) => ({ ...prev, remark: v as string }))
              }
            />
            <IsActive
              value={brandForm.is_active ?? true}
              onChange={(v) =>
                setBrandForm((prev) => ({ ...prev, is_active: v }))
              }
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
    </div>
  );
};

export default ModelSetup;
