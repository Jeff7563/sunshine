import { useEffect, useState } from "react";
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import type { CompanyPrefixItem, CompanyPrefixFormData } from "./types";
import { ogPrefixesCompanyAPI } from "@/regionAPI/og/og_prefixes_company";
import { toast } from "sonner";

const INITIAL_PREFIX_FORM: CompanyPrefixFormData = {
  prefix_code: "",
  prefix_name: "",
  prefix_remark: "",
  is_active: true,
};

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
    handleEdit,
    handleDelete: baseHandleDelete,
    resetForm,
  } = useSetupCrud<CompanyPrefixItem, CompanyPrefixFormData>({
    initialData: [],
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

  const loadData = async () => {
    setIsLoading(true);
    try {
      const items = await ogPrefixesCompanyAPI.listPrefixesCompany();
      setItems(items.map((item) => ({
        id: item.id ?? 0,
        prefix_id: item.id ?? 0,
        prefix_code: item.code_prefix,
        prefix_name: item.prefix_name,
        prefix_remark: "",
        is_active: item.is_active,
      })));
    } catch (error) {
      console.error("Failed to load company prefixes:", error);
      toast.error("โหลดข้อมูลไม่สำเร็จ");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async () => {
    if (!formData.prefix_name) {
      toast.error("กรุณาระบุชื่อคำนำหน้า");
      return;
    }
    try {
      const payload = {
        code_prefix: formData.prefix_code,
        prefix_name: formData.prefix_name,
        is_active: formData.is_active,
      };
      if (editingId !== null) {
        await ogPrefixesCompanyAPI.updatePrefixesCompany(editingId, payload);
        toast.success("แก้ไขข้อมูลสำเร็จ");
      } else {
        await ogPrefixesCompanyAPI.createPrefixesCompany(payload);
        toast.success("บันทึกข้อมูลสำเร็จ");
      }
      resetForm();
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error("บันทึกข้อมูลไม่สำเร็จ");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await ogPrefixesCompanyAPI.deletePrefixesCompany(id);
      toast.success("ลบข้อมูลสำเร็จ");
      await loadData();
    } catch (error) {
      console.error(error);
      toast.error("ลบข้อมูลไม่สำเร็จ");
    }
  };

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
