import { FaBoxesStacked, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { useFreebieGroupCrud } from "../hooks";
import type { FreebieGroupItem } from "../types";
import type { ColumnDefinition } from '@/components';
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface FreebieGroupPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const FreebieGroupPage = ({ hideTable = false, hideForm = false }: FreebieGroupPageProps) => {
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
  } = useFreebieGroupCrud();
  
  const [detailItem, setDetailItem] = useState<FreebieGroupItem | null>(null);

  const columns: ColumnDefinition<FreebieGroupItem>[] = [
    {
      header: "รหัสกลุ่ม",
      key: "group_code",
      width: "150px",
    },
    {
      header: "ชื่อกลุ่ม",
      key: "group_name",
      width: "25%",
    },
    {
      header: "หมายเหตุ",
      key: "group_remark",
      render: (item) => item.group_remark || "-",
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
                onDelete={() => handleDelete(item.group_id)}
            />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กลุ่มของแถม"
        subtitle="จัดการข้อมูลกลุ่มของแถม"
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
                label="รหัสกลุ่ม"
                placeholder="เช่น GRP001"
                value={formData.group_code}
                onChange={(v) => updateField("group_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อกลุ่ม"
                placeholder="เช่น กลุ่มของแถม A"
                required
                value={formData.group_name}
                onChange={(v) => updateField("group_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับกลุ่มของแถม..."
                value={formData.group_remark}
                onChange={(v) => updateField("group_remark", v as string)}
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
        <DashboardMainTable<FreebieGroupItem>
          title="รายการข้อมูลกลุ่มของแถมทั้งหมด"
          subtitle="กลุ่มของแถม"
          icon={FaBoxesStacked}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัสกลุ่ม, ชื่อกลุ่ม, หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มกลุ่มของแถมใหม่"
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
            title="รายละเอียดกลุ่มของแถม" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัสกลุ่ม: ${detailItem.group_code}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อกลุ่ม</label>
                    <p className="font-medium text-slate-900">{detailItem.group_name}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">หมายเหตุ</label>
                    <p className="text-slate-900">{detailItem.group_remark || '-'}</p>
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

export default FreebieGroupPage;
