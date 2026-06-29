import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { OccupationGroupItem, OccupationGroupFormData } from "./types";

const INITIAL_FORM: OccupationGroupFormData = {
  code: "",
  name: "",
  is_active: true,
};

const MOCK_OCCUPATION_GROUPS: OccupationGroupItem[] = [];

export const useOccupationGroupCrud = () => {
  const [isLoading, setIsLoading] = useState(false);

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
  } = useSetupCrud<OccupationGroupItem, OccupationGroupFormData>({
    initialData: MOCK_OCCUPATION_GROUPS,
    initialForm: INITIAL_FORM,
    searchFields: ["code", "name"],
    idField: "occupation_group_id",
    toFormData: (item) => ({
      code: item.code,
      name: item.name,
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id,
      occupation_group_id: id,
      code: form.code,
      name: form.name,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.name ? "กรุณาระบุชื่อ" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "กลุ่มอาชีพ",
  });

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Replace with actual API call when backend is ready
        setItems(MOCK_OCCUPATION_GROUPS);
      } catch (error) {
        console.error("Failed to load occupation groups:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [setItems]);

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
    isLoading,
  };
};
