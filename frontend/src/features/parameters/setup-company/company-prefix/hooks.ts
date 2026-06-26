import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { CompanyPrefixItem, CompanyPrefixFormData } from "./types";

const INITIAL_PREFIX_FORM: CompanyPrefixFormData = {
  prefix_code: "",
  prefix_name: "",
  prefix_remark: "",
  is_active: true,
};

// Mock data for development - replace with actual API call when backend is ready
const MOCK_COMPANY_PREFIXES: CompanyPrefixItem[] = [];

export const useCompanyPrefixCrud = () => {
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
  } = useSetupCrud<CompanyPrefixItem, CompanyPrefixFormData>({
    initialData: MOCK_COMPANY_PREFIXES,
    initialForm: INITIAL_PREFIX_FORM,
    searchFields: ["prefix_code", "prefix_name", "prefix_remark"],
    idField: "prefix_id",
    toFormData: (item) => ({
      prefix_code: item.prefix_code,
      prefix_name: item.prefix_name,
      prefix_remark: item.prefix_remark ?? "",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      prefix_id: id,
      prefix_code: form.prefix_code,
      prefix_name: form.prefix_name,
      prefix_remark: form.prefix_remark,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => (!form.prefix_name ? "กรุณาระบุชื่อคำนำหน้า" : null),
    deleteConfirmText: "คุณต้องการลบข้อมูลนี้หรือไม่?",
    entityLabel: "คำนำหน้าบริษัท",
  });

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        // Replace with actual API call when backend is ready
        setItems(MOCK_COMPANY_PREFIXES);
      } catch (error) {
        console.error("Failed to load company prefixes:", error);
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
