import { useEffect } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import { usePdProductTypeVehicle } from "@/regionAPI";
import type { ProductGroupItem, ProductGroupFormData } from "./types";

const INITIAL_GROUP_FORM: ProductGroupFormData = {
  group_code: "",
  group_name: "",
  group_remark: "",
  is_active: true,
};

export const useProductGroupCrud = () => {
  // เชื่อม backend จริง: pd_product_type_vehicle (กลุ่มประเภทสินค้ารถ)
  const { data, loading, create, update, remove } = usePdProductTypeVehicle();

  const {
    editingId,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    setItems,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
  } = useSetupCrud<ProductGroupItem, ProductGroupFormData>({
    initialData: [],
    initialForm: INITIAL_GROUP_FORM,
    searchFields: ["group_code", "group_name", "group_remark"],
    idField: "group_id",
    toFormData: (item) => ({
      group_code: item.group_code,
      group_name: item.group_name,
      group_remark: item.group_remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      group_id: id,
      group_code: form.group_code,
      group_name: form.group_name,
      group_remark: form.group_remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.group_name ? "กรุณาระบุชื่อกลุ่มประเภทสินค้ารถ" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "กลุ่มประเภทสินค้ารถ",
    onSave: async (form, id) => {
      const payload = {
        name: form.group_name,
        code: form.group_code,
        remark: form.group_remark,
        is_active: form.is_active,
      };
      if (id) {
        await update(id, payload);
      } else {
        await create(payload);
      }
    },
    onDelete: async (id) => {
      await remove(id);
    },
  });

  // sync ข้อมูลจาก API → table ของ useSetupCrud
  useEffect(() => {
    setItems(
      data.map((row) => ({
        id: row.id,
        group_id: row.id,
        group_code: row.code ?? "",
        group_name: row.name,
        group_remark: row.remark ?? "",
        is_active: row.is_active,
        isActive: row.is_active,
      }))
    );
  }, [data, setItems]);

  return {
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
    isLoading: loading,
  };
};
