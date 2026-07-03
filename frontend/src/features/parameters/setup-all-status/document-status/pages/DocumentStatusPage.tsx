import { FaFileLines } from "react-icons/fa6";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SegmentedControl from "@/components/forms/SegmentedControl";
import type { DocumentStatusItem, DocumentItemType } from '@/regionAPI/doc/doc_document_status_setup/types';
import { useDocumentStatusPage } from '@/regionAPI/doc/doc_document_status_setup/useDocumentStatusPage';
import type { ColumnDefinition } from '@/components';
import { ITEM_TYPE_OPTIONS, ITEM_TYPE_LABELS, ITEM_TYPE_STYLES } from '@/regionAPI/doc/doc_document_status_setup/types';

const DocumentStatusPage = () => {
  const {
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
  } = useDocumentStatusPage();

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

        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
         formData={formData}/>
      </FormSection>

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
