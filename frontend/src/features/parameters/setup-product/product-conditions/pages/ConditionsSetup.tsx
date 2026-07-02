import { FaShieldHalved, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { ColumnDefinition } from "@/components";
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import {
  useProductConditionPage,
  type ConditionItem,
} from "@/regionAPI/pd/pd_product_condition/useProductConditionPage";

interface ConditionsSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ConditionsSetup = ({ hideTable = false, hideForm = false }: ConditionsSetupProps) => {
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
  } = useProductConditionPage();

  const [detailItem, setDetailItem] = useState<ConditionItem | null>(null);

  const columns: ColumnDefinition<ConditionItem>[] = [
    {
      header: "Cond ID",
      key: "cond_id",
      width: "30%",
    },
    {
      header: "ชื่อสภาพรถ",
      key: "cond_name",
    },
    {
      header: "หมายเหตุ",
      key: "remark",
      render: (item) => item.remark || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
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
        title="สภาพรถ"
        subtitle="จัดการข้อมูลสภาพรถที่ใช้ในระบบ"
        icon={FaShieldHalved}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขสภาพรถ" : "เพิ่มสภาพรถใหม่"}
          icon={FaShieldHalved}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="ชื่อสภาพรถ"
              placeholder="เช่น สภาพดี"
              required
              value={formData.cond_name}
              onChange={(v) => updateField("cond_name", v as string)}
            />
            <div>
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุหมายเหตุหรือรายละเอียดเพิ่มเติม..."
                value={formData.remark}
                onChange={(v) => updateField("remark", v as string)}
              />
            </div>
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
           formData={formData}/>
        </FormSection>
      )}

      {!hideTable && (
        <DashboardMainTable<ConditionItem>
          title="รายการสภาพรถ"
          subtitle="สภาพรถทั้งหมด"
          icon={FaShieldHalved}
          columns={columns}
          data={pagination.pagedItems}
          loading={loading}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
          headerActions={
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหา Cond ID, ชื่อสภาพรถ, หมายเหตุ..."
              />
              </div>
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
            title="รายละเอียดสภาพรถ" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัส: ${detailItem.cond_id}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อสภาพรถ</label>
                    <p className="font-medium text-slate-900">{detailItem.cond_name}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">หมายเหตุ</label>
                    <p className="text-slate-900">{detailItem.remark || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">สถานะ</label>
                    <p className={detailItem.is_active !== false ? "text-green-600" : "text-red-600"}>
                        {detailItem.is_active !== false ? "เปิด" : "ปิด"}
                    </p>
                </div>
            </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default ConditionsSetup;
