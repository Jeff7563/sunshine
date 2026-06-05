import { FaArrowRightArrowLeft } from "react-icons/fa6";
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
import type { TransferStatusItem, TransferStatusFormData, TransferItemType } from "../types";
import type { ColumnDefinition } from '@/components';
import { ITEM_TYPE_OPTIONS, ITEM_TYPE_LABELS, ITEM_TYPE_STYLES } from "../types";

const INITIAL_TRANSFER_STATUS_FORM: TransferStatusFormData = {
  transfer_status_code: "",
  transfer_status_name: "",
  transfer_status_remarks: "",
  item_type: "vehicle",
  is_active: true,
};

const TransferStatusPage = () => {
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
  } = useSetupCrud<TransferStatusItem, TransferStatusFormData>({
    initialData: [],
    initialForm: INITIAL_TRANSFER_STATUS_FORM,
    searchFields: ["transfer_status_code", "transfer_status_name", "transfer_status_remarks", "item_type"],
    idField: "transfer_status_id",
    toFormData: (item) => ({
      transfer_status_code: item.transfer_status_code,
      transfer_status_name: item.transfer_status_name,
      transfer_status_remarks: item.transfer_status_remarks ?? "",
      item_type: item.item_type ?? "vehicle",
      is_active: item.is_active ?? item.isActive !== false,
    }),
    toItem: (form, id) => ({
      id: id,
      transfer_status_id: id,
      transfer_status_code: form.transfer_status_code,
      transfer_status_name: form.transfer_status_name,
      transfer_status_remarks: form.transfer_status_remarks,
      item_type: form.item_type,
      isActive: form.is_active,
      is_active: form.is_active,
    }),
    validate: (form) => {
      if (!form.transfer_status_code) return "กรุณาระบุรหัสสถานะโอนย้าย";
      if (!form.transfer_status_name) return "กรุณาระบุชื่อสถานะโอนย้าย";
      return null;
    },
    deleteConfirmText: "คุณต้องการลบข้อมูลสถานะโอนย้ายนี้หรือไม่?",
    entityLabel: "สถานะโอนย้าย",
  });

  // TODO: Replace with actual API hook when available
  // const { data: transferStatusRows } = useTransferStatus();

  // Mock data for development
  useEffect(() => {
    const mockData: TransferStatusItem[] = [
      {
        id: 1,
        transfer_status_id: 1,
        transfer_status_code: "PENDING",
        transfer_status_name: "รอโอนย้าย",
        transfer_status_remarks: "รอการโอนย้ายไปยังคลังปลายทาง",
        item_type: "vehicle",
        is_active: true,
      },
      {
        id: 2,
        transfer_status_id: 2,
        transfer_status_code: "IN_TRANSIT",
        transfer_status_name: "อยู่ระหว่างการโอนย้าย",
        transfer_status_remarks: "กำลังดำเนินการโอนย้าย",
        item_type: "vehicle",
        is_active: true,
      },
      {
        id: 3,
        transfer_status_id: 3,
        transfer_status_code: "COMPLETED",
        transfer_status_name: "โอนย้ายเรียบร้อย",
        transfer_status_remarks: "การโอนย้ายเสร็จสมบูรณ์",
        item_type: "spare_part",
        is_active: true,
      },
    ];
    setItems(mockData);
  }, [setItems]);

  const columns: ColumnDefinition<TransferStatusItem>[] = [
    {
      header: "รหัสสถานะ",
      key: "transfer_status_code",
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
      key: "transfer_status_name",
    },
    {
      header: "หมายเหตุ",
      key: "transfer_status_remarks",
      render: (item) => item.transfer_status_remarks || "-",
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
          onDelete={() => handleDelete(item.transfer_status_id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะโอนย้าย"
        subtitle="จัดการข้อมูลสถานะโอนย้ายสินค้า"
        icon={FaArrowRightArrowLeft}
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
              onChange={(v) => updateField("item_type", v as TransferItemType)}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัสสถานะ"
                placeholder="เช่น PENDING, IN_TRANSIT"
                required
                value={formData.transfer_status_code}
                onChange={(v) => updateField("transfer_status_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อสถานะ"
                placeholder="เช่น รอโอนย้าย"
                required
                value={formData.transfer_status_name}
                onChange={(v) => updateField("transfer_status_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติม..."
                value={formData.transfer_status_remarks}
                onChange={(v) => updateField("transfer_status_remarks", v as string)}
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

      <DashboardMainTable<TransferStatusItem>
        title="รายการข้อมูลสถานะโอนย้ายทั้งหมด"
        subtitle="สถานะโอนย้าย"
        icon={FaArrowRightArrowLeft}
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

export default TransferStatusPage;
