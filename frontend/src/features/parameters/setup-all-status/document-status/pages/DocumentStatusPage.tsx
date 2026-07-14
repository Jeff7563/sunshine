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
import type { DocumentStatusItem } from '@/regionAPI/doc/doc_document_status_setup/types';
import { useDocumentStatusPage } from '@/regionAPI/doc/doc_document_status_setup/controller';
import type { ColumnDefinition } from '@/components';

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
    productTypeOptions,
  } = useDocumentStatusPage();

  const columns: ColumnDefinition<DocumentStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "document_status_code",
      width: "150px",
    },
    {
      header: "ประเภทสินค้า",
      key: "product_type_name",
      align: "center",
      width: "150px",
      render: (item) =>
        item.product_type_name ? (
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-600 border-blue-200">
            {item.product_type_name}
          </span>
        ) : (
          "-"
        ),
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
            options={productTypeOptions}
            value={formData.pd_product_type_id ?? 0}
            onChange={(v) => updateField("pd_product_type_id", Number(v) || null)}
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
