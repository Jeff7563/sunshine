import { FaBoxesStacked, FaEye } from "react-icons/fa6";
import { useState } from "react";
import FormInput from "@/features/parameters/shared/components/FormInput";
import FormSection from "@/features/parameters/shared/components/FormSection";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { useProductGroupCrud } from "../hooks";
import type { ProductGroupItem } from "../types";
import type { ColumnDefinition } from '@/components';
import ModalFrame from "@/components/ui/Modal/ModalFrame";

interface ProductGroupPageProps {
  hideTable?: boolean;
  hideForm?: boolean;
}

const ProductGroupPage = ({ hideTable = false, hideForm = false }: ProductGroupPageProps) => {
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
  } = useProductGroupCrud();
  
  const [detailItem, setDetailItem] = useState<ProductGroupItem | null>(null);

  const columns: ColumnDefinition<ProductGroupItem>[] = [
    {
      header: "รหัสกลุ่ม",
      key: "group_code",
      width: "150px",
    },
    {
      header: "ชื่อกลุ่มประเภทสินค้ารถ",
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
        title="กลุ่มประเภทสินค้ารถ"
        subtitle="จัดการข้อมูลกลุ่มประเภทสินค้ารถ"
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
                label="ชื่อกลุ่มประเภทสินค้ารถ"
                placeholder="เช่น กลุ่มรถยนต์"
                required
                value={formData.group_name}
                onChange={(v) => updateField("group_name", v as string)}
              />
            </div>

            <div>
              <FormInput
                label="หมายเหตุ"
                placeholder="ใส่ข้อมูลเพิ่มเติมเกี่ยวกับกลุ่มประเภทสินค้ารถ..."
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
        <DashboardMainTable<ProductGroupItem>
          title="รายการข้อมูลกลุ่มประเภทสินค้ารถทั้งหมด"
          subtitle="กลุ่มประเภทสินค้ารถ"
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
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold hover:bg-primary-600 transition-colors whitespace-nowrap"
                >
                  + เพิ่มกลุ่มประเภทสินค้ารถใหม่
                </button>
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
            title="รายละเอียดกลุ่มประเภทสินค้ารถ" 
            onClose={() => setDetailItem(null)}
            subtitle={`รหัสกลุ่ม: ${detailItem.group_code}`}
        >
            <div className="space-y-4">
                <div>
                    <label className="text-sm text-slate-500">ชื่อกลุ่มประเภทสินค้ารถ</label>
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

export default ProductGroupPage;
