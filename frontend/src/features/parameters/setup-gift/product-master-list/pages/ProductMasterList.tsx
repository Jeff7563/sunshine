import React, { useEffect } from 'react';
import { FaBox } from "react-icons/fa6";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import { LookupInput, SectionTitle } from '@/components';
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useSetupCrud } from "../../../setup-product/shared/hooks/useSetupCrud";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchBar from "@/components/forms/SearchBar";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { ProductMasterItem, ProductMasterFormData } from "../types";
import type { ColumnDefinition } from "@/components";


const CONSUMABLE_OPTIONS = [
  { label: "ไม่ใช่", value: 0 },
  { label: "ใช่", value: 1 },
];

const NET_PRICE_OPTIONS = [
  { label: "ลดได้", value: 0 },
  { label: "ล็อคราคา", value: 1 },
];

const DISCONTINUED_OPTIONS = [
  { label: "ปกติ", value: 0 },
  { label: "ห้ามสั่งเพิ่ม", value: 1 },
];

const PRODUCT_MASTER_INITIAL_FORM: ProductMasterFormData = {
  category_id: 0,
  product_id: 0,
  product_name_th: "",
  product_name_en: "",
  product_group: "",
  brand_id: 0,
  unit_th: "",
  compatible_models: "",
  substitute_id: "",
  standard_cost: "",
  price_level_1: "",
  price_level_2: "",
  price_level_3: "",
  min_stock: "",
  max_stock: "",
  is_consumable: 0,
  is_net_price: 0,
  is_discontinued: 0,
  is_active: true,
};

type CategoryLookupItem = {
  category_id: number;
  category_name: string;
};

type BrandLookupItem = {
  brand_id: number;
  brand_name: string;
};

type UnitLookupItem = {
  unit_id: number;
  unit_th: string;
  unit_en: string;
};

type ProductGroupLookupItem = {
  product_group_id: number;
  product_group_name: string;
};

type SubstituteLookupItem = {
  product_id: number;
  product_name_th: string;
  product_name_en?: string;
};

const categoryLookupData: CategoryLookupItem[] = [];
const brandLookupData: BrandLookupItem[] = [];
const unitLookupData: UnitLookupItem[] = [];
const productGroupLookupData: ProductGroupLookupItem[] = [];
const substituteLookupData: SubstituteLookupItem[] = [];

const getCategoryDisplay = (categoryId: number) => {
  if (!categoryId) return "";
  const selected = categoryLookupData.find(
    (item) => item.category_id === categoryId,
  );
  if (!selected) return String(categoryId);
  return `${selected.category_id} - ${selected.category_name}`;
};

const getBrandDisplay = (brandId: number) => {
  if (!brandId) return "";
  const selected = brandLookupData.find((item) => item.brand_id === brandId);
  if (!selected) return String(brandId);
  return `${selected.brand_id} - ${selected.brand_name}`;
};

const getUnitDisplay = (unitTh: string) => {
  if (!unitTh) return "";
  const selected = unitLookupData.find((item) => item.unit_th === unitTh);
  if (!selected) return unitTh;
  return `${selected.unit_id} - ${selected.unit_th}`;
};

const getProductGroupDisplay = (productGroup: string) => {
  if (!productGroup) return "";
  const selected = productGroupLookupData.find(
    (item) => item.product_group_name === productGroup,
  );
  if (!selected) return productGroup;
  return `${selected.product_group_id} - ${selected.product_group_name}`;
};

const getSubstituteDisplay = (substituteId: string) => {
  if (!substituteId) return "";
  const selected = substituteLookupData.find(
    (item) => String(item.product_id) === substituteId,
  );
  if (!selected) return substituteId;
  return `${selected.product_id} - ${selected.product_name_th}${
    selected.product_name_en ? ` / ${selected.product_name_en}` : ""
  }`;
};

interface ProductMasterListProps {
  hideTable?: boolean;
  hideForm?: boolean;
  onBack?: () => void;
  initialEditingId?: number | null;
  initialFormData?: ProductMasterFormData | null;
}

const ProductMasterList = ({
  hideTable = false,
  hideForm = false,
  onBack,
  initialEditingId = null,
  initialFormData = null,
}: ProductMasterListProps) => {
  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    setFormData,
    setEditingId,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<ProductMasterItem, ProductMasterFormData>({
    initialData: [],
    initialForm: PRODUCT_MASTER_INITIAL_FORM,
    idField: "product_id",
    searchFields: [
      "product_id",
      "product_name_th",
      "product_name_en",
      "product_group",
      "brand_id",
      "category_id",
      "substitute_id",
    ],
    toFormData: (item) => ({
      category_id: item.category_id,
      product_id: item.product_id,
      product_name_th: item.product_name_th,
      product_name_en: item.product_name_en ?? "",
      product_group: item.product_group ?? "",
      brand_id: item.brand_id,
      unit_th: item.unit_th,
      compatible_models: item.compatible_models ?? "",
      substitute_id: item.substitute_id ?? "",
      standard_cost: item.standard_cost ?? "",
      price_level_1: item.price_level_1 ?? "",
      price_level_2: item.price_level_2 ?? "",
      price_level_3: item.price_level_3 ?? "",
      min_stock: item.min_stock ?? "",
      max_stock: item.max_stock ?? "",
      is_consumable: item.is_consumable,
      is_net_price: item.is_net_price,
      is_discontinued: item.is_discontinued,
      is_active: item.is_active ?? true,
    }),
    toItem: (form, id) => ({
      id,
      product_id: id,
      product_name_th: form.product_name_th,
      product_name_en: form.product_name_en,
      category_id: form.category_id,
      category_name: categoryLookupData.find(
        (c) => c.category_id === form.category_id,
      )?.category_name,
      product_group: form.product_group,
      brand_id: form.brand_id,
      brand_name: brandLookupData.find((b) => b.brand_id === form.brand_id)
        ?.brand_name,
      unit_th: form.unit_th,
      compatible_models: form.compatible_models,
      substitute_id: form.substitute_id,
      standard_cost: form.standard_cost
        ? Number(form.standard_cost)
        : undefined,
      price_level_1: form.price_level_1
        ? Number(form.price_level_1)
        : undefined,
      price_level_2: form.price_level_2
        ? Number(form.price_level_2)
        : undefined,
      price_level_3: form.price_level_3
        ? Number(form.price_level_3)
        : undefined,
      min_stock: form.min_stock ? Number(form.min_stock) : undefined,
      max_stock: form.max_stock ? Number(form.max_stock) : undefined,
      is_consumable: form.is_consumable,
      is_net_price: form.is_net_price,
      is_discontinued: form.is_discontinued,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (
        !form.product_name_th ||
        !form.unit_th ||
        !form.category_id ||
        !form.brand_id
      ) {
        return "กรุณากรอกข้อมูลที่จำเป็น (ชื่อสินค้า, หน่วยนับ, ประเภทสินค้า, ยี่ห้อ)";
      }
      return null;
    },
    deleteConfirmText: "คุณแน่ใจหรือไม่ที่จะลบข้อมูลสินค้าหลักนี้?",
    entityLabel: "ข้อมูลสินค้าหลัก",
  });

  useEffect(() => {
    if (initialEditingId !== null) {
      setEditingId(initialEditingId);
    }
    if (initialFormData) {
      setFormData(initialFormData);
    }
  }, [initialEditingId, initialFormData, setEditingId, setFormData]);

  const handleSaveInternal = async () => {
    await handleSubmit();
    if (onBack) onBack();
  };

  const handleCancelInternal = () => {
    resetForm();
    if (onBack) onBack();
  };

  const columns: ColumnDefinition<ProductMasterItem>[] = [
    {
      header: "Product ID",
      key: "product_id",
      width: "10%",
    },
    {
      header: "ชื่อสินค้า (ไทย)",
      key: "product_name_th",
    },
    {
      header: "ประเภทสินค้า",
      key: "category_id",
      render: (item) => getCategoryDisplay(item.category_id),
    },
    {
      header: "ยี่ห้อ",
      key: "brand_id",
      render: (item) => getBrandDisplay(item.brand_id),
    },
    {
      header: "ราคาขายระดับ 1",
      key: "price_level_1",
      render: (item) =>
        item.price_level_1 ? item.price_level_1.toLocaleString() : "-",
    },
    {
      header: "ราคาขายระดับ 2",
      key: "price_level_2",
      render: (item) =>
        item.price_level_2 ? item.price_level_2.toLocaleString() : "-",
    },
    {
      header: "ราคาขายระดับ 3",
      key: "price_level_3",
      render: (item) =>
        item.price_level_3 ? item.price_level_3.toLocaleString() : "-",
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
            onDelete={() => handleDelete(item.product_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {!hideForm && !hideTable && (
        <SetupPageHeader
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle="ตั้งค่าข้อมูลสินค้าหลัก"
          icon={FaBox}
        />
      )}

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          {/* ข้อมูลพื้นฐานสินค้า */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลพื้นฐานสินค้า
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <LookupInput
                label="ประเภทสินค้า"
                placeholder="เลือกประเภท..."
                value={formData.category_id ? String(formData.category_id) : ""}
                displayValue={getCategoryDisplay(formData.category_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField("category_id", Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) =>
                  updateField("category_id", Number(item.category_id ?? 0))
                }
                lookupColumns={[
                  { key: "category_id", label: "Category ID", width: "30%" },
                  { key: "category_name", label: "ชื่อประเภท", width: "70%" },
                ]}
                lookupData={
                  (categoryLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
                }
                lookupTitle="เลือกประเภทสินค้า"
                required
              />

              <FormInput
                label="รหัสสินค้า"
                placeholder="เช่น PRD001"
                value={formData.product_id ? String(formData.product_id) : ""}
                onChange={(v) => updateField("product_id", Number(v) || 0)}
                type="number"
              />

              <LookupInput
                label="กลุ่มสินค้า"
                placeholder="เลือกกลุ่มสินค้า..."
                value={formData.product_group ?? ""}
                displayValue={getProductGroupDisplay(formData.product_group ?? "")}
                onChange={(v) => updateField("product_group", v as string)}
                onSelect={(item) =>
                  updateField(
                    "product_group",
                    (item as ProductGroupLookupItem).product_group_name,
                  )
                }
                lookupColumns={[
                  {
                    key: "product_group_id",
                    label: "Group ID",
                    width: "30%",
                  },
                  {
                    key: "product_group_name",
                    label: "กลุ่มสินค้า",
                    width: "70%",
                  },
                ]}
                lookupData={
                  (productGroupLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
                }
                lookupTitle="เลือกกลุ่มสินค้า"
              />

              <div className="md:col-span-1">
                <FormInput
                  label="ชื่อสินค้า - ไทย"
                  placeholder="ระบุชื่อสินค้าภาษาไทย..."
                  value={formData.product_name_th}
                  onChange={(v) => updateField("product_name_th", v as string)}
                  required
                />
              </div>

              <div className="md:col-span-1">
                <FormInput
                  label="ชื่อสินค้า - อังกฤษ"
                  placeholder="Enter product name in English..."
                  value={formData.product_name_en}
                  onChange={(v) => updateField("product_name_en", v as string)}
                />
              </div>

              <LookupInput
                label="ยี่ห้อ"
                placeholder="เลือกยี่ห้อ..."
                value={formData.brand_id ? String(formData.brand_id) : ""}
                displayValue={getBrandDisplay(formData.brand_id)}
                onChange={(value) => {
                  const parsed = Number(value);
                  updateField("brand_id", Number.isNaN(parsed) ? 0 : parsed);
                }}
                onSelect={(item) =>
                  updateField("brand_id", Number(item.brand_id ?? 0))
                }
                lookupColumns={[
                  { key: "brand_id", label: "Brand ID", width: "30%" },
                  { key: "brand_name", label: "ชื่อยี่ห้อ", width: "70%" },
                ]}
                lookupData={
                  (brandLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
                }
                lookupTitle="เลือกยี่ห้อสินค้า"
                required
              />

              <LookupInput
                label="หน่วยนับ - ไทย"
                placeholder="เลือกหน่วยนับ..."
                value={formData.unit_th ?? ""}
                displayValue={getUnitDisplay(formData.unit_th ?? "")}
                onChange={(v) => updateField("unit_th", v as string)}
                onSelect={(item) => updateField("unit_th", (item as UnitLookupItem).unit_th)}
                lookupColumns={[
                  { key: "unit_id", label: "Unit ID", width: "30%" },
                  { key: "unit_th", label: "หน่วยนับ", width: "70%" },
                ]}
                lookupData={(unitLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)}
                lookupTitle="เลือกหน่วยนับ"
                required
              />

              <LookupInput
                label="รหัสเบอร์แทน"
                placeholder="เลือกรหัสเบอร์แทน..."
                value={formData.substitute_id ?? ""}
                displayValue={getSubstituteDisplay(formData.substitute_id ?? "")}
                onChange={(v) => updateField("substitute_id", v as string)}
                onSelect={(item) =>
                  updateField(
                    "substitute_id",
                    String((item as SubstituteLookupItem).product_id),
                  )
                }
                lookupColumns={[
                  { key: "product_id", label: "Product ID", width: "20%" },
                  { key: "product_name_th", label: "ชื่อสินค้า (ไทย)", width: "50%" },
                  { key: "product_name_en", label: "ชื่อสินค้า (อังกฤษ)", width: "30%" },
                ]}
                lookupData={
                  (substituteLookupData as unknown as Record<string, unknown>[]).filter((item: any) => item.is_active !== false)
                }
                lookupTitle="เลือกรหัสเบอร์แทน"
              />

              <div className="lg:col-span-1">
                <FormInput
                  label="ใช้กับรุ่น"
                  placeholder="ระบุรุ่นสินค้าที่ใช้ได้ (คั่นด้วยลูกน้ำ)..."
                  value={formData.compatible_models}
                  onChange={(v) => updateField("compatible_models", v as string)}
                />
              </div>
            </div>
          </div>

          {/* ข้อมูลราคา */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลราคา
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <FormInput
                label="ราคาทุนมาตรฐาน"
                placeholder="0.00"
                value={formData.standard_cost}
                onChange={(v) => updateField("standard_cost", Number(v) || 0)}
                type="number"
              />

              <FormInput
                label="ราคาขายระดับ 1"
                placeholder="0.00"
                value={formData.price_level_1}
                onChange={(v) => updateField("price_level_1", Number(v) || 0)}
                type="number"
              />

              <FormInput
                label="ราคาขายระดับ 2"
                placeholder="0.00"
                value={formData.price_level_2}
                onChange={(v) => updateField("price_level_2", Number(v) || 0)}
                type="number"
              />

              <FormInput
                label="ราคาขายระดับ 3"
                placeholder="0.00"
                value={formData.price_level_3}
                onChange={(v) => updateField("price_level_3", Number(v) || 0)}
                type="number"
              />
            </div>
          </div>

          {/* ข้อมูลสต็อกและตั้งค่า */}
          <div className="mb-6">
            <SectionTitle as="h3" className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-primary-500 rounded-full"></span>
              ข้อมูลสต็อกและตั้งค่า
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <FormInput
                label="สต็อกต่ำสุด"
                placeholder="0"
                value={formData.min_stock}
                onChange={(v) => updateField("min_stock", Number(v) || 0)}
                type="number"
              />

              <FormInput
                label="สต็อกสูงสุด"
                placeholder="0"
                value={formData.max_stock}
                onChange={(v) => updateField("max_stock", Number(v) || 0)}
                type="number"
              />

          
              <SegmentedControl
                label="วัสดุสิ้นเปลือง"
                options={CONSUMABLE_OPTIONS}
                value={formData.is_consumable}
                onChange={(v) => updateField("is_consumable", v as number)}
              />

              
              <SegmentedControl
                label="ราคาสุทธิ"
                options={NET_PRICE_OPTIONS}
                value={formData.is_net_price}
                onChange={(v) => updateField("is_net_price", v as number)}
              />

              
              <SegmentedControl
                label="เลิกผลิต"
                options={DISCONTINUED_OPTIONS}
                value={formData.is_discontinued}
                onChange={(v) => updateField("is_discontinued", v as number)}
              />

              <div className="flex items-end">
                <IsActive
                  value={formData.is_active}
                  onChange={(v) => updateField("is_active", v)}
                />
              </div>
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
            formData={formData}
          />
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable
          title="รายการข้อมูลที่บันทึกแล้ว"
          subtitle="ตั้งค่าข้อมูลสินค้าหลัก"
          icon={FaBox}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <>
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Product ID, ชื่อสินค้า, ยี่ห้อ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มสินค้าหลักใหม่"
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

export default ProductMasterList;