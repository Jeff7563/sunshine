import { useRef } from "react";
import { TbX, TbFileText } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import { DashboardMainTable } from '@/components';
import type { DocContractStatusTypeRecord } from '@/regionAPI/doc/doc_contract_status_types/types';
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useContractStatusTypePage } from '@/regionAPI/doc/doc_contract_status_types/useContractStatusTypePage';

const ContractStatuses = () => {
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
  } = useContractStatusTypePage();

  const getPaymentNotificationLabel = (value: string): string => {
    return value === "notify" ? "แจ้งเตือน" : "ไม่แจ้งเตือน";
  };

  const handleEditWithScroll = (item: DocContractStatusTypeRecord) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<DocContractStatusTypeRecord>[] = [
    { header: "รหัสสถานะสัญญา", key: "code", width: "15%" },
    { header: "คำอธิบายสถานะ", key: "name", width: "35%" },
    {
      header: "การแจ้งเตือนการชำระเงิน",
      align: "center",
      width: "20%",
      render: (item) => (
        <span className={`text-sm font-medium ${item.remark === "notify" ? "text-green-600" : "text-gray-600"}`}>
          {getPaymentNotificationLabel(item.remark || "notify")}
        </span>
      ),
    },
    {
      header: "สถานะ",
      align: "center",
      width: "10%",
      render: (item) => (
        <span className={item.is_active !== false ? "text-green-600" : "text-red-600"}>
          {item.is_active !== false ? "เปิด" : "ปิด"}
        </span>
      ),
    },
    {
      header: "จัดการ",
      align: "center",
      width: "15%",
      render: (item) => (
        <ActionButtons onEdit={() => handleEditWithScroll(item)} onDelete={() => handleDelete(item.id)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สถานะสัญญา"
        subtitle="จัดการข้อมูลสถานะสัญญาที่ใช้ในระบบ"
        icon={TbFileText}
      />

      <FormSection
        ref={formSectionRef}
        title={editingId !== null ? "แก้ไขข้อมูลสถานะสัญญา" : "เพิ่มข้อมูลสถานะสัญญาใหม่"}
        icon={TbFileText}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสสถานะสัญญา"
            placeholder="ระบุรหัสสถานะ"
            value={formData.code}
            onChange={(value) => updateField("code", String(value))}
            required
          />
          <FormInput
            label="คำอธิบายสถานะ"
            placeholder="ระบุคำอธิบายสถานะ"
            value={formData.name}
            onChange={(value) => updateField("name", String(value))}
            required
          />
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">การแจ้งเตือนการชำระเงิน</label>
            <div className="flex items-center gap-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentNotification"
                  value="notify"
                  checked={formData.remark === "notify"}
                  onChange={(e) => updateField("remark", e.target.value)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">แจ้งเตือน</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentNotification"
                  value="do_not_notify"
                  checked={formData.remark === "do_not_notify"}
                  onChange={(e) => updateField("remark", e.target.value)}
                  className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">ไม่แจ้งเตือน</span>
              </label>
            </div>
          </div>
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
        title="รายการสถานะสัญญา"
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

export default ContractStatuses;
