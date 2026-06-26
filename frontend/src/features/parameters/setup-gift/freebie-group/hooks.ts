import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { FreebieGroupItem, FreebieGroupFormData } from "./types";

const INITIAL_GROUP_FORM: FreebieGroupFormData = {
  group_code: "",
  group_name: "",
  group_remark: "",
  is_active: true,
};

// Mock data for development - replace with actual API call when backend is ready
const MOCK_FREEBIE_GROUPS: FreebieGroupItem[] = [];

export const useFreebieGroupCrud = () => {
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
  } = useSetupCrud<FreebieGroupItem, FreebieGroupFormData>({
    initialData: MOCK_FREEBIE_GROUPS,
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
    validate: (form) => (!form.group_name ? "กรุณาระบุชื่อกลุ่มของแถม" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "กลุ่มของแถม",
  });

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Replace with actual API call when backend is ready
        setItems(MOCK_FREEBIE_GROUPS);
      } catch (error) {
        console.error('Failed to load freebie groups:', error);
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
