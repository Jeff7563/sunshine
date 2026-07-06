import { useRef } from "react";
import { TbX, TbReportMoney } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { ExpenseEntryItem } from '@/regionAPI/sl/sl_expense_entry/uiTypes';
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useExpenseEntryPage } from '@/regionAPI/sl/sl_expense_entry/useExpenseEntryPage';

const ExpenseEntryPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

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
  } = useExpenseEntryPage();

  const handleEditWithScroll = (item: ExpenseEntryItem) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<ExpenseEntryItem>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "8%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสค่าใช้จ่าย",
      key: "expense_code",
      width: "20%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
          {item.expense_code}
        </span>
      ),
    },
    {
      header: "ช่วงเปอร์เซ็นต์ (เริ่ม %)",
      key: "percent_from",
      width: "18%",
      align: "right",
      render: (item) =>
        `${item.percent_from.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`,
    },
    {
      header: "ช่วงเปอร์เซ็นต์ (สิ้นสุด %)",
      key: "percent_to",
      width: "18%",
      align: "right",
      render: (item) =>
        `${item.percent_to.toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %`,
    },
    {
      header: "คะแนน",
      key: "score",
      align: "center",
      width: "10%",
      render: (item) => (
        <span className="inline-flex items-center justify-center w-12 h-7 rounded-lg bg-blue-50 text-blue-700 font-bold text-sm">
          {item.score}
        </span>
      ),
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
      width: "16%",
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
        title="สัดส่วนค่าใช้จ่ายต่อรายได้"
        subtitle="จัดการข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้และคะแนนสำหรับการประเมิน"
        icon={TbReportMoney}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้"
            : "เพิ่มข้อมูลสัดส่วนค่าใช้จ่ายต่อรายได้ใหม่"
        }
        icon={TbReportMoney}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormInput
            label="รหัสค่าใช้จ่าย"
            placeholder="ระบุรหัสค่าใช้จ่าย"
            value={formData.expense_code}
            onChange={(value) => updateField("expense_code", String(value))}
            required
          />
          <FormInput
            label="ช่วงเปอร์เซ็นต์ (เริ่ม %)"
            type="number"
            placeholder="0.00"
            value={formData.percent_from}
            onChange={(value) => updateField("percent_from", value)}
            required
          />
          <FormInput
            label="ช่วงเปอร์เซ็นต์ (สิ้นสุด %)"
            type="number"
            placeholder="0.00"
            value={formData.percent_to}
            onChange={(value) => updateField("percent_to", value)}
            required
          />
          <FormInput
            label="คะแนน"
            type="number"
            placeholder="0"
            value={formData.score}
            onChange={(value) => updateField("score", value)}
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
        title="รายการสัดส่วนค่าใช้จ่ายต่อรายได้"
        subtitle={`${pagination.totalItems} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagination.pagedItems}
        loading={loading}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัสค่าใช้จ่าย..."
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
    </div>
  );
};

export default ExpenseEntryPage;
