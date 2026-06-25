import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { FreebieTypeItem, FreebieTypeFormData } from "./types";

const INITIAL_FORM: FreebieTypeFormData = {
  type_code: "",
  type_name: "",
  type_remark: "",
  is_active: true,
};

const MOCK_DATA: FreebieTypeItem[] = [];

export const useFreebieTypeCrud = () => {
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
  } = useSetupCrud<FreebieTypeItem, FreebieTypeFormData>({
    initialData: MOCK_DATA,
    initialForm: INITIAL_FORM,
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
    entityLabel: "ประเภทของแถม",
  });

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        setItems(MOCK_DATA);
      } catch (error) {
        console.error('Failed to load freebie types:', error);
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
