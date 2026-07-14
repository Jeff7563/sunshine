import { FaBoxesStacked, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import { useAccessoryTypePage } from '@/regionAPI/pr/pr_gift_accessory_type/controller';
import type { AccessoryTypeItem } from '@/regionAPI/pr/pr_gift_accessory_type/types';
import type { ColumnDefinition } from '@/components';
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface AccessoryTypePageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const AccessoryTypePage = ({ hideTable = false, hideForm = false }: AccessoryTypePageProps) => {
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
  } = useAccessoryTypePage();
  
  const [detailItem, setDetailItem] = useState<AccessoryTypeItem | null>(null);

  const columns: ColumnDefinition<AccessoryTypeItem>[] = [
    {
      header: "รหัสประเภท",
      key: "type_code",
      width: "150px",
    },
    {
      header: "ชื่อประเภท",
      key: "type_name",
      width: "25%",
    },
    {
      header: "กลุ่ม",
      key: "type_group",
      width: "15%",
      render: (item) => item.type_group || "-",
    },
    {
      header: "หมายเหตุ",
      key: "type_remark",
      render: (item) => item.type_remark || "-",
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
                onDelete={() => handleDelete(item.type_id)}
            />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทอุปกรณ์"
        subtitle="จัดการข้อมูลประเภทอุปกรณ์"
        icon={FaBoxesStacked}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัสประเภท"
                placeholder="เช่น ACC001"
                value={formData.type_code}
                onChange={(v) => updateField("type_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อประเภท"
                placeholder="เช่น กล้องวงจรปิด"
                required
                value={formData.type_name}
                onChange={(v) => updateField("type_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="กลุ่ม"
                placeholder="เช่น ของแถม, อุปกรณ์ตกแต่ง"
                value={formData.type_group}
                onChange={(v) => updateField("type_group", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับประเภทอุปกรณ์..."
                value={formData.type_remark}
                onChange={(v) => updateField("type_remark", v as string)}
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
            formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<AccessoryTypeItem>
          title="รายการข้อมูลประเภทอุปกรณ์ทั้งหมด"
          subtitle="ประเภทอุปกรณ์"
          icon={FaBoxesStacked}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัสประเภท, ชื่อประเภท, กลุ่ม, หมายเหตุ..."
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
      )}
      
      {detailItem && (
        <ModalFrame 
            title="รายละเอียดประเภทอุปกรณ์" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัสประเภท: ${detailItem.type_code}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อประเภท</label>
                    <p className="font-medium text-slate-900">{detailItem.type_name}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">กลุ่ม</label>
                    <p className="text-slate-900">{detailItem.type_group || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">หมายเหตุ</label>
                    <p className="text-slate-900">{detailItem.type_remark || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">สถานะ</label>
                    <p className={(detailItem.is_active ?? detailItem.isActive !== false) ? "text-green-600" : "text-red-600"}>
                        {(detailItem.is_active ?? detailItem.isActive !== false) ? "ใช้งาน" : "ไม่ใช้งาน"}
                    </p>
                </div>
            </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default AccessoryTypePage;
