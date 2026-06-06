import { FaFileLines } from "react-icons/fa6";
import { useEffect } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import { useSetupCrud } from "@/features/parameters/setup-product/shared/hooks/useSetupCrud";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import SetupFormActions from "@/features/parameters/setup-product/shared/components/SetupFormActions";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { DocumentStatusItem, DocumentStatusFormData, DocumentItemType } from "../types";
import type { ColumnDefinition } from '@/components';
import { ITEM_TYPE_OPTIONS, ITEM_TYPE_LABELS, ITEM_TYPE_STYLES } from "../types";

const INITIAL_DOCUMENT_STATUS_FORM: DocumentStatusFormData = {
  document_status_code: "",
  document_status_name: "",
  document_status_remarks: "",
  item_type: "vehicle",
  is_active: true,
};

const DocumentStatusPage = () => {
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
  } = useSetupCrud<DocumentStatusItem, DocumentStatusFormData>({
    initialData: [],
    initialForm: INITIAL_DOCUMENT_STATUS_FORM,
    searchFields: ["document_status_code", "document_status_name", "document_status_remarks", "item_type"],
    idField: "document_status_id",
    toFormData: (item) => ({
      document_status_code: item.document_status_code,
      document_status_name: item.document_status_name,
      document_status_remarks: item.document_status_remarks ?? "",
      item_type: item.item_type ?? "vehicle",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      document_status_id: id,
      document_status_code: form.document_status_code,
      document_status_name: form.document_status_name,
      document_status_remarks: form.document_status_remarks,
      item_type: form.item_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.document_status_code) return "กรุณาระบุรหัสสถานะเอกสาร";
      if (!form.document_status_name) return "กรุณาระบุชื่อสถานะเอกสาร";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลสถานะเอกสารนี้หรือไม่?",
    entityLabel: "สถานะเอกสาร",
  });

  // Mock data for development
  useEffect(() => {
    const mockData: DocumentStatusItem[] = [
      {
        id: 1,
        document_status_id: 1,
        document_status_code: "DRAFT",
        document_status_name: "ฉบับร่าง",
        document_status_remarks: "เอกสารยังไม่ได้ส่งอนุมัติ",
        item_type: "vehicle",
        is_active: true,
      },
      {
        id: 2,
        document_status_id: 2,
        document_status_code: "PENDING",
        document_status_name: "รออนุมัติ",
        document_status_remarks: "รอการอนุมัติจากผู้มีอำนาจ",
        item_type: "vehicle",
        is_active: true,
      },
      {
        id: 3,
        document_status_id: 3,
        document_status_code: "APPROVED",
        document_status_name: "อนุมัติแล้ว",
        document_status_remarks: "เอกสารได้รับการอนุมัติแล้ว",
        item_type: "spare_part",
        is_active: true,
      },
      {
        id: 4,
        document_status_id: 4,
        document_status_code: "REJECTED",
        document_status_name: "ปฏิเสธ",
        document_status_remarks: "เอกสารถูกปฏิเสธ",
        item_type: "freebie",
        is_active: true,
      },
    ];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<DocumentStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "document_status_code",
      width: "150px",
    },
    {
      header: "ประเภทสินค้า",
      key: "item_type",
      align: "center",
      width: "150px",
      render: (item) => {
        const style = ITEM_TYPE_STYLES[item.item_type];
        return (
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-bold ${style.bg} ${style.text} ${style.border}`}
          >
            {ITEM_TYPE_LABELS[item.item_type]}
          </span>
        );
      },
    },
    {
      header: "ชื่อสถานะ",
      key: "document_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "document_status_remarks",
      render: (item) => item.document_status_remarks || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span
          className={
            (item.is_active ?? item.isActive !== false)
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {(item.is_active ?? item.isActive !== false) ? "ใช้งาน" : "ไม่ใช้งาน"}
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
          onDelete={() => handleDelete(item.document_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะเอกสาร"
        subtitle="จัดการข้อมูลสถานะเอกสาร"
        icon={FaFileLines}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="mb-6 w-[500px]">
            <SegmentedControl
              label="ประเภทสินค้า"
              options={ITEM_TYPE_OPTIONS}
              value={formData.item_type}
              onChange={(v) => updateField("item_type", v as DocumentItemType)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัสสถานะ"
                placeholder="เช่น DRAFT, PENDING"
                required
                value={formData.document_status_code}
                onChange={(v) => updateField("document_status_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อสถานะ"
                placeholder="เช่น ฉบับร่าง"
                required
                value={formData.document_status_name}
                onChange={(v) => updateField("document_status_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
                value={formData.document_status_remarks}
                onChange={(v) => updateField("document_status_remarks", v as string)}
              />
            </div>

            <div className="flex items-center h-11">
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

      <DashboardMainTable<DocumentStatusItem>
        title="รายการข้อมูลสถานะเอกสารทั้งหมด"
        subtitle="สถานะเอกสาร"
        icon={FaFileLines}
        columns={columns}
        data={pagination.pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัส, ชื่อสถานะ, หมายเหตุ..."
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

export default DocumentStatusPage;
