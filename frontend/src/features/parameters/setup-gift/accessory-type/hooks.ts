import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { AccessoryTypeItem, AccessoryTypeFormData } from "./types";

const INITIAL_TYPE_FORM: AccessoryTypeFormData = {
  type_code: "",
  type_name: "",
  type_remark: "",
  is_active: true,
};

// Mock data for development - replace with actual API call when backend is ready
const MOCK_ACCESSORY_TYPES: AccessoryTypeItem[] = [];

export const useAccessoryTypeCrud = () => {
  const [isLoading, setIsLoading] = useState(false);

  const {
    editingId,
    showForm,
    setShowForm,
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
  } = useSetupCrud<AccessoryTypeItem, AccessoryTypeFormData>({
    initialData: MOCK_ACCESSORY_TYPES,
    initialForm: INITIAL_TYPE_FORM,
    searchFields: ["type_code", "type_name", "type_remark"],
    idField: "type_id",
    toFormData: (item) => ({
      type_code: item.type_code,
      type_name: item.type_name,
      type_remark: item.type_remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      type_id: id,
      type_code: form.type_code,
      type_name: form.type_name,
      type_remark: form.type_remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.type_name ? "กรุณาระบุชื่อประเภท" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "ประเภทอุปกรณ์",
  });

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Replace with actual API call when backend is ready
        // const data = await fetchAccessoryTypes();
        setItems(MOCK_ACCESSORY_TYPES);
      } catch (error) {
        console.error('Failed to load accessory types:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [setItems]);

  return {
    editingId,
    showForm,
    setShowForm,
    searchTerm,
    setSearchTerm,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    isLoading,
  };
};
