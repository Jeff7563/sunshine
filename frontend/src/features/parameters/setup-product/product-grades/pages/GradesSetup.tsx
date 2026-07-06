import { FaLayerGroup, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/components/setup/FormInput";
import FormSection from "@/components/setup/FormSection";
import IsActive from "@/components/setup/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/components/setup/SearchFilter";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/components/setup/ActionButtons";
import type { ColumnDefinition  } from '@/components';
import ModalFrame from "@/components/ui/Modal/ModalFrame";
import {
  useProductGradePage,
  type GradeItem,
} from "@/regionAPI/pd/pd_product_grade/useProductGradePage";

interface GradesSetupProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const GradesSetup = ({ hideTable = false, hideForm = false }: GradesSetupProps) => {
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
    error,
  } = useProductGradePage();

  const [detailItem, setDetailItem] = useState<GradeItem | null>(null);

  const columns: ColumnDefinition<GradeItem>[] = [
    {
      header: "Grade ID",
      key: "grade_id",
      width: "25%",
    },
    {
      header: "ชื่อเกรด",
      key: "grade_name",
    },
    {
      header: "รายละเอียด",
      key: "grade_description",
      render: (item) => item.grade_description || "-",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "150px",
      render: (item) => (
        <span
          className={
            item.is_active !== false
              ? "text-green-600"
              : "text-red-600"
          }
        >
          {item.is_active !== false ? "ใช้งาน" : "ไม่ใช้งาน"}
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

  if (loading) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="เกรดสินค้า"
          subtitle="จัดการข้อมูลเกรดสินค้า"
          icon={FaLayerGroup}
        />
        <div className="text-center py-8 text-gray-500">กำลังโหลดข้อมูล...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <SetupPageHeader
          title="เกรดสินค้า"
          subtitle="จัดการข้อมูลเกรดสินค้า"
          icon={FaLayerGroup}
        />
        <div className="text-center py-8 text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="เกรดสินค้า"
        subtitle="จัดการข้อมูลเกรดสินค้า"
        icon={FaLayerGroup}
      />

      {!hideForm && (
        <FormSection
          id="form-section"
          title={editingId !== null ? "แก้ไขข้อมูล" : "เพิ่มข้อมูลใหม่"}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
            <div>
              <FormInput
                label="ชื่อเกรด"
                placeholder="เช่น A"
                required
                value={formData.grade_name}
                onChange={(v) => updateField("grade_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="รายละเอียด / หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับเกรดสินค้า..."
                value={formData.grade_description}
                onChange={(v) => updateField("grade_description", v as string)}
              />
            </div>

            <div className="flex items-center h-11 ">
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
        <DashboardMainTable<GradeItem>
          title="รายการข้อมูลเกรดสินค้าทั้งหมด"
          subtitle="เกรดสินค้า"
          icon={FaLayerGroup}
          columns={columns}
          data={pagination.pagedItems}
          emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ยังไม่มีข้อมูล"}
          headerActions={
            <>
              <SearchFilter
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="ค้นหาชื่อเกรด, รายละเอียด..."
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
            title="รายละเอียดเกรดสินค้า" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัส: ${detailItem.grade_id}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อเกรด</label>
                    <p className="font-medium text-slate-900">{detailItem.grade_name}</p>
                </div>

                <div>
                    <label className="text-sm text-slate-500">รายละเอียด</label>
                    <p className="text-slate-900">{detailItem.grade_description || '-'}</p>
                </div>
                <div>
                    <label className="text-sm text-slate-500">สถานะ</label>
                    <p className={detailItem.is_active !== false ? "text-green-600" : "text-red-600"}>
                        {detailItem.is_active !== false ? "ใช้งาน" : "ไม่ใช้งาน"}
                    </p>
                </div>
            </div>
        </ModalFrame>
      )}
    </div>
  );
};

export default GradesSetup;
