import React from "react";
import { FaPercent } from "react-icons/fa6";
import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import { useVatConfig } from "@/regionAPI/vat/vat_config/hook";
import type {
  VatConfigRecord,
  VatConfigUpsertPayload,
} from "@/regionAPI/vat/vat_config/types";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "../../../setup-product/shared/components/SetupFormActions";
import ActionButtons from "../../../shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";

const VAT_INITIAL_FORM: VatConfigUpsertPayload = {
  rate: 0,
  is_active: true,
};

const VatPage = () => {
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [formData, setFormData] =
    React.useState<VatConfigUpsertPayload>(VAT_INITIAL_FORM);
  const [currentPage, setCurrentPage] = React.useState(1);

  const { data, createVatConfig, updateVatConfig, deleteVatConfig } =
    useVatConfig();

  const pageSize = 10;
  const filteredData = data.filter(
    (item) =>
      String(item.id).includes(searchTerm) ||
      String(item.rate).includes(searchTerm),
  );
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const updateField = (field: keyof VatConfigUpsertPayload, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData(VAT_INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    try {
      if (editingId !== null) {
        await updateVatConfig(editingId, formData);
      } else {
        await createVatConfig(formData);
      }
      resetForm();
    } catch (err) {
      console.error("Error submitting VAT config:", err);
    }
  };

  const handleEdit = (item: VatConfigRecord) => {
    setFormData({
      rate: item.rate,
      is_active: item.is_active,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("คุณแน่ใจหรือไม่ที่จะลบอัตราภาษีมูลค่าเพิ่มนี้?")) {
      try {
        await deleteVatConfig(id);
      } catch (err) {
        console.error("Error deleting VAT config:", err);
      }
    }
  };

  const columns = [
    {
      header: "VAT ID",
      key: "id",
      width: "20%",
    },
    {
      header: "อัตราภาษีมูลค่าเพิ่ม (%)",
      key: "rate",
      render: (item: VatConfigRecord) => `${item.rate}%`,
    },
    {
      header: "สถานะ",
      align: "center" as const,
      width: "20%",
      render: (item: VatConfigRecord) => (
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
      align: "center" as const,
      width: "120px",
      render: (item: VatConfigRecord) => (
        <div className="flex items-center justify-center gap-2">
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "กรอกข้อมูลรายละเอียด"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormInput
              label="อัตราภาษีมูลค่าเพิ่ม (%)"
              placeholder="เช่น 7"
              value={String(formData.rate ?? "")}
              onChange={(v) => updateField("rate", Number(v))}
              type="number"
              required
            />

            <div className="mt-8">
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <SetupFormActions
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
           formData={formData}/>
        </FormSection>
      )}

      <DashboardMainTable<any>
        title="รายการข้อมูลที่บันทึกแล้ว"
        subtitle="อัตราภาษีมูลค่าเพิ่ม"
        icon={FaPercent}
        columns={columns}
        data={paginatedData}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา vat_id, อัตราภาษี..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage: currentPage,
          totalItems: filteredData.length,
          pageSize: 10,
          onPageChange: (page) => setCurrentPage(page),
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default VatPage;
