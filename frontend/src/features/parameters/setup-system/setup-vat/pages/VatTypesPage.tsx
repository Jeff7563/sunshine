import React, { useEffect, useMemo } from "react";
import { FaTags } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useVatTypes } from "@/regionAPI/vat/vat_types/hook";
import type {
  VatTypeRecord,
  VatTypeUpsertPayload,
} from "@/regionAPI/vat/vat_types/types";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import { filterItems } from "../../../shared/utils/filterUtils";
import type { ColumnDefinition } from "@/components";
import { Alert } from "@/utils/sweetalert";
import { validateForm, vatTypeSchema } from "@/utils/validation";

const VAT_TYPE_INITIAL_FORM: VatTypeUpsertPayload = {
  code: "",
  name: "",
  is_active: true,
};

const VatTypesPage = () => {
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [formData, setFormData] = React.useState<VatTypeUpsertPayload>(
    VAT_TYPE_INITIAL_FORM,
  );
  const [currentPage, setCurrentPage] = React.useState(1);

  const { data, loading, error, createVatType, updateVatType } = useVatTypes();

  const pageSize = 10;

  const filteredData = useMemo(
    () =>
      filterItems({
        items: data,
        searchTerm,
        searchFields: ["id", "code", "name"],
      }),
    [data, searchTerm],
  );

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const updateField = (
    field: keyof VatTypeUpsertPayload,
    value: string | boolean,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData(VAT_TYPE_INITIAL_FORM);
    setEditingId(null);
  };

  const validateFormData = (): boolean => {
    const errors = validateForm(vatTypeSchema, formData);
    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors).find(
        (err) => typeof err === "string",
      );
      void Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        (firstError as string) || "กรุณาตรวจสอบข้อมูลที่กรอก",
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateFormData()) return;

    const payload: VatTypeUpsertPayload = {
      code: formData.code.trim(),
      name: formData.name.trim(),
      is_active: formData.is_active ?? true,
    };

    try {
      if (editingId !== null) {
        await updateVatType(editingId, payload);
        await Alert.success("อัพเดตสำเร็จ", "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว");
      } else {
        await createVatType(payload);
        await Alert.success("บันทึกสำเร็จ", "ข้อมูลถูกบันทึกเรียบร้อยแล้ว");
      }
      resetForm();
    } catch (err) {
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "เกิดข้อผิดพลาด",
      );
    }
  };

  const handleEdit = (item: VatTypeRecord) => {
    setFormData({
      code: item.code,
      name: item.name,
      is_active: item.is_active,
    });
    setEditingId(item.id);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<VatTypeRecord>[] = [
    {
      header: "รหัส",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อ",
      key: "name",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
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
          <ActionButtons onEdit={() => handleEdit(item)} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภท VAT"
        subtitle="จัดการข้อมูลประเภทภาษีมูลค่าเพิ่ม"
        icon={FaTags}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded mb-4">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="รหัส"
            placeholder="ระบุรหัสประเภท VAT"
            value={formData.code}
            onChange={(v) => updateField("code", String(v))}
            required
          />

          <FormInput
            label="ชื่อ"
            placeholder="ระบุชื่อประเภท VAT"
            value={formData.name}
            onChange={(v) => updateField("name", String(v))}
            required
          />

          <div className="mt-4">
            <IsActive
              value={formData.is_active ?? true}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<VatTypeRecord>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="ประเภท VAT"
        icon={FaTags}
        columns={columns}
        data={paginatedData}
        loading={loading}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหา รหัส, ชื่อ..."
          />
        }
        pagination={{
          currentPage,
          totalItems: filteredData.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default VatTypesPage;
