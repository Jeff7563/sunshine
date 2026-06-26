import { FaBuilding, FaEye } from "react-icons/fa6";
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
import { useCompanyPrefixCrud } from "../hooks";
import type { CompanyPrefixItem } from "../types";
import type { ColumnDefinition } from '@/components';
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface CompanyPrefixPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const CompanyPrefixPage = ({ hideTable = false, hideForm = false }: CompanyPrefixPageProps) => {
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
  } = useCompanyPrefixCrud();
  
  const [detailItem, setDetailItem] = useState<CompanyPrefixItem | null>(null);

  const columns: ColumnDefinition<CompanyPrefixItem>[] = [
    {
      header: "รหัสคำนำหน้า",
      key: "prefix_code",
      width: "150px",
    },
    {
      header: "ชื่อคำนำหน้า",
      key: "prefix_name",
      width: "25%",
    },
    {
      header: "หมายเหตุ",
      key: "prefix_remark",
      render: (item) => item.prefix_remark || "-",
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
                onDelete={() => handleDelete(item.prefix_id)}
            />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="คำนำหน้าบริษัท"
        subtitle="จัดการข้อมูลคำนำหน้าบริษัท"
        icon={FaBuilding}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="รหัสคำนำหน้า"
                placeholder="เช่น บจก."
                value={formData.prefix_code}
                onChange={(v) => updateField("prefix_code", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="ชื่อคำนำหน้า"
                placeholder="เช่น บริษัท จำกัด"
                required
                value={formData.prefix_name}
                onChange={(v) => updateField("prefix_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับคำนำหน้าบริษัท..."
                value={formData.prefix_remark}
                onChange={(v) => updateField("prefix_remark", v as string)}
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
        <DashboardMainTable<CompanyPrefixItem>
          title="รายการข้อมูลคำนำหน้าบริษัททั้งหมด"
          subtitle="คำนำหน้าบริษัท"
          icon={FaBuilding}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหารหัสคำนำหน้า, ชื่อคำนำหน้า, หมายเหตุ..."
              />
              {editingId !== null && (
                <SetupAddButton
                  onClick={resetForm}
                  label="เพิ่มคำนำหน้าบริษัทใหม่"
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
            title="รายละเอียดคำนำหน้าบริษัท" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัสคำนำหน้า: ${detailItem.prefix_code}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อคำนำหน้า</label>
                    <p className="font-medium text-slate-900">{detailItem.prefix_name}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">หมายเหตุ</label>
                    <p className="text-slate-900">{detailItem.prefix_remark || '-'}</p>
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

export default CompanyPrefixPage;
