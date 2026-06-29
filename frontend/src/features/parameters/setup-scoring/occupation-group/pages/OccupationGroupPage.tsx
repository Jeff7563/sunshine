import { FaEye, FaUsers } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from "@/components";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { useOccupationGroupCrud } from "../hooks";
import type { OccupationGroupItem } from "../types";
import type { ColumnDefinition } from "@/components";
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface OccupationGroupPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const OccupationGroupPage = ({
  hideTable = false,
  hideForm = false,
}: OccupationGroupPageProps) => {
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
  } = useOccupationGroupCrud();

  const [detailItem, setDetailItem] = useState<OccupationGroupItem | null>(
    null,
  );

  const columns: ColumnDefinition<OccupationGroupItem>[] = [
    {
      header: "รหัส",
      key: "code",
      width: "150px",
    },
    {
      header: "ชื่อ",
      key: "name",
      width: "25%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
      width: "160px",
      render: (item) => (
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => setDetailItem(item)}
            className="p-2 text-slate-500 hover:text-blue-600 transition-colors"
            title="ดูรายละเอียด"
          >
            <FaEye />
          </button>
          <ActionButtons
            onEdit={() => handleEdit(item)}
            onDelete={() => handleDelete(item.occupation_group_id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กลุ่มอาชีพ"
        subtitle="จัดการข้อมูลกลุ่มอาชีพ"
        icon={FaUsers}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัส"
                placeholder="เช่น OCC001"
                value={formData.code}
                onChange={(v) => updateField("code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อ"
                placeholder="เช่น กลุ่มพนักงานบริษัท"
                required
                value={formData.name}
                onChange={(v) => updateField("name", v as string)}
              />
            </div>

            <div className="flex items-center h-11">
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
      )}

      {!hideTable && (
        <DashboardMainTable<OccupationGroupItem>
          title="รายการข้อมูลกลุ่มอาชีพทั้งหมด"
          subtitle="กลุ่มอาชีพ"
          icon={FaUsers}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัส, ชื่อ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มกลุ่มอาชีพใหม่"
                />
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
      )}

      {detailItem && (
        <ModalFrame
          title="รายละเอียดกลุ่มอาชีพ"
          onClose={() => setDetailItem(null)}
          subtitle={`รหัส: ${detailItem.code}`}
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-500">ชื่อ</label>
              <p className="font-medium text-slate-900">{detailItem.name}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500">สถานะ</label>
              <p
                className={
                  (detailItem.is_active ?? detailItem.isActive !== false)
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {(detailItem.is_active ?? detailItem.isActive !== false)
                  ? "ใช้งาน"
                  : "ไม่ใช้งาน"}
              </p>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default OccupationGroupPage;
