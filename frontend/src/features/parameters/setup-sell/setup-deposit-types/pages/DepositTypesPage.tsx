import { useRef } from "react";
import { TbX, TbCoins } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import { DashboardMainTable } from '@/components';
import type { DepositTypeItem } from '@/regionAPI/sl/sl_deposit_type/types';
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useDepositTypePage } from '@/regionAPI/sl/sl_deposit_type/useDepositTypePage';

const DepositTypesPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    updateField,
    pagination,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
  } = useDepositTypePage();

  const handleEditWithScroll = (item: DepositTypeItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<DepositTypeItem>[] = [
    {
      header: "รหัส",
      key: "id",
      width: "10%",
      align: "center",
      render: (item) => (
        <span className="text-sm text-gray-600">{item.id}</span>
      ),
    },
    {
      header: "ประเภทเงินมัดจำ",
      key: "name",
      width: "60%",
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
      width: "15%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEditWithScroll(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทเงินมัดจำ"
        subtitle="จัดการข้อมูลประเภทเงินมัดจำที่ใช้ในระบบ"
        icon={TbCoins}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขข้อมูลประเภทเงินมัดจำ"
            : "เพิ่มข้อมูลประเภทเงินมัดจำใหม่"
        }
        icon={TbCoins}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสประเภทเงินมัดจำ"
            placeholder="ระบุรหัสประเภทเงินมัดจำ"
            value={formData.code ?? ""}
            onChange={(value) => updateField("code", String(value))}
            required
          />
          <FormInput
            label="ประเภทเงินมัดจำ"
            placeholder="ระบุชื่อประเภทเงินมัดจำ"
            value={formData.name}
            onChange={(value) => updateField("name", String(value))}
            required
          />
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => updateField("is_active", v)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {editingId !== null ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
          </button>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการประเภทเงินมัดจำ"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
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

export default DepositTypesPage;
