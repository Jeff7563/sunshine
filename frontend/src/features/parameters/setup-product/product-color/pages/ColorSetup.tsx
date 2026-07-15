import { FaPalette, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import type { ColumnDefinition } from "@/components";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import {
  useProductColorPage,
  type ColorItem,
} from "@/regionAPI/pd/pd_product_color/controller";

interface ColorSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ColorSetup = ({
  hideTable = false,
  hideForm = false,
}: ColorSetupProps) => {
  const {
    editingId,
    formData,
    updateField,
    searchTerm,
    setSearchTerm,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    brandOptions,
  } = useProductColorPage();

  const [detailItem, setDetailItem] = useState<ColorItem | null>(null);

  const columns: ColumnDefinition<ColorItem>[] = [
    {
      header: "ลำดับ",
      align: "center",
      width: "80px",
      render: (_item, index) =>
        (pagination.currentPage - 1) * (pagination.pageSize ?? 10) + index + 1,
    },

    { header: "ชื่อสี", key: "color_name" },
    {
      header: "ยี่ห้อ",
      key: "brand_name",
      render: (item) => item.brand_name || "-",
    },
    { header: "หมายเหตุ", key: "remark", render: (item) => item.remark || "-" },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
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
            onDelete={() => handleDelete(item.id)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สีรถ"
        subtitle="จัดการข้อมูลสีรถจักรยานยนต์ทั้งหมด"
        icon={FaPalette}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูลสีรถ" : "เพิ่มสีรถใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <FormInput
              label="ยี่ห้อ"
              type="select"
              required
              value={formData.brand_id ?? ""}
              onChange={(v) =>
                updateField("brand_id", v === "" ? null : Number(v))
              }
              options={[
                { value: "", label: "-- เลือกยี่ห้อ --" },
                ...brandOptions.map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <FormInput
              label="ชื่อสี"
              placeholder="เช่น สีแดง"
              required
              value={formData.color_name}
              onChange={(v) => updateField("color_name", v as string)}
            />
            <FormInput
              label="หมายเหตุ / รายละเอียดเพิ่มเติม"
              placeholder="ระบุหมายเหตุหรือรายละเอียดเพิ่มเติม..."
              value={formData.remark}
              onChange={(v) => updateField("remark", v as string)}
            />
            <div className="mt-9">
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
        <DashboardMainTable<ColorItem>
          title="รายการข้อมูลสีรถ"
          subtitle="สีรถทั้งหมด"
          icon={FaPalette}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูลสีรถ"}
          headerActions={
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหา Color ID, ชื่อสี, หมายเหตุ..."
            />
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
          title="รายละเอียดข้อมูลสี"
          onClose={() => setDetailItem(null)}
          subtitle={`รหัส: ${detailItem.color_id}`}
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-slate-500">ยี่ห้อ</label>
              <p className="font-medium text-slate-900">
                {detailItem.brand_name || "-"}
              </p>
            </div>
            <div>
              <label className="text-sm text-slate-500">ชื่อสี</label>
              <p className="font-medium text-slate-900">
                {detailItem.color_name}
              </p>
            </div>
            <div>
              <label className="text-sm text-slate-500">หมายเหตุ</label>
              <p className="text-slate-900">{detailItem.remark || "-"}</p>
            </div>
            <div>
              <label className="text-sm text-slate-500">สถานะ</label>
              <p
                className={
                  detailItem.is_active !== false
                    ? "text-green-600"
                    : "text-red-600"
                }
              >
                {detailItem.is_active !== false ? "เปิด" : "ปิด"}
              </p>
            </div>
          </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default ColorSetup;
