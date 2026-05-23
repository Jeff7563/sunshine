import { FaPencil } from "react-icons/fa6";
import { useMemo, useState } from "react";
import FormSection from "../../../../parameters/shared/components/FormSection";
import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import SetupPageHeader from "../../shared/components/SetupPageHeader";
import SetupAddButton from "../../../shared/components/SetupAddButton";
import SetupFormActions from "../../shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import type { ProductTypeItem, ProductTypeFormData } from "../types";
import {
  usePdProductType,
  type PdProductTypeRecord,
  type PdProductTypeUpsertPayload,
} from "@/regionAPI/pd";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";
import { Alert } from "../../../../../utils/sweetalert";
import { usePagination } from "../../../../../shared";
import { filterItems } from "../../../shared/utils/filterUtils";

const INITIAL_PRODUCT_TYPE_FORM: ProductTypeFormData = {
  category_name: "",
  remark: "",
  is_active: true,
};

const mapTypeFromApi = (item: PdProductTypeRecord): ProductTypeItem => ({
  id: item.category_id,
  category_id: item.category_id,
  category_name: item.category_name,
  remark: item.remark ?? "",
  is_active: item.is_active,
});

const mapPayloadToApi = (
  form: ProductTypeFormData,
): PdProductTypeUpsertPayload => ({
  name: form.category_name,
  remark: form.remark,
  is_active: form.is_active,
});

const ProductSetup = () => {
  const {
    data,
    loading,
    error,
    createProductType,
    updateProductType,
    deleteProductType,
  } = usePdProductType();
  const items = useMemo(() => data.map(mapTypeFromApi), [data]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<ProductTypeFormData>(
    INITIAL_PRODUCT_TYPE_FORM,
  );

  const filteredItems = filterItems({
    items,
    searchTerm,
    searchFields: ["category_name", "remark"] as (keyof ProductTypeItem)[],
  });

  const pagination = usePagination({
    items: filteredItems,
    pageSize: 10,
    resetDeps: [searchTerm],
  });

  const handleSubmit = async () => {
    if (!formData.category_name) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทสินค้า");
      return;
    }

    try {
      if (editingId !== null) {
        await updateProductType(editingId, mapPayloadToApi(formData));
        Alert.success("อัพเดตสำเร็จ", "ประเภทสินค้าถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createProductType(mapPayloadToApi(formData));
        Alert.success("บันทึกสำเร็จ", "ประเภทสินค้าถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      console.error("Error saving product type:", err);
      Alert.error(
        "เกิดข้อผิดพลาด",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลได้",
      );
    }
  };

  const handleEdit = (item: ProductTypeItem) => {
    setEditingId(item.category_id);
    setFormData({
      category_name: item.category_name,
      remark: item.remark ?? "",
      is_active: item.is_active !== false,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = (id: number) => {
    Alert.confirmDelete("คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?", "ยืนยันการลบ").then(
      async (result) => {
        if (result.isConfirmed) {
          try {
            await deleteProductType(id);
            Alert.success("ลบสำเร็จ", "ประเภทสินค้าถูกลบเรียบร้อยแล้ว");
          } catch (err) {
            console.error("Error deleting product type:", err);
            Alert.error(
              "เกิดข้อผิดพลาด",
              err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลได้",
            );
          }
        }
      },
    );
  };

  const resetForm = () => {
    setFormData(INITIAL_PRODUCT_TYPE_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const updateField = <K extends keyof ProductTypeFormData>(
    key: K,
    value: ProductTypeFormData[K],
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const columns: ColumnDefinition<ProductTypeItem>[] = [
    {
      header: "ชื่อประเภทสินค้า",
      key: "category_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.category_id)}
        />
      ),
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="ประเภทสินค้า"
          subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ"
          icon={FaPencil}
        />
        <div className="text-center py-8 text-gray-500">กำลังโหลดข้อมูล...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="ประเภทสินค้า"
          subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ"
          icon={FaPencil}
        />
        <div className="text-center py-8 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทสินค้า"
        subtitle="จัดการข้อมูลประเภทสินค้าที่ใช้ในระบบ"
        icon={FaPencil}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="ชื่อประเภทสินค้า"
                placeholder="เช่น เครื่องใช้ไฟฟ้า"
                value={formData.category_name}
                onChange={(v) => updateField("category_name", v as string)}
                required
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>

            <div className="flex items-center h-11 ">
              <IsActive
                value={formData.is_active}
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

      <DashboardMainTable<ProductTypeItem>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaPencil}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อประเภท, หมายเหตุ..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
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
    </div>
  );
};

export default ProductSetup;
