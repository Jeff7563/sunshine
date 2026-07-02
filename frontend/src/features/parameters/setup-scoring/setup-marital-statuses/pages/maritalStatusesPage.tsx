import React from "react";
import { FiSave, FiList } from "react-icons/fi";
import { TbSettings, TbX } from "react-icons/tb";
import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components";
import type { CtmMaritalStatusRecord } from "@/regionAPI/ctm/ctm_marital_status/types";
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import FormSection from "@/components/setup/FormSection";
import { useMaritalStatusPage } from "@/regionAPI/ctm/ctm_marital_status/useMaritalStatusPage";

const MaritalStatusPage: React.FC = () => {
  const {
    editingId,
    formData,
    searchTerm,
    setSearchTerm,
    filteredItems,
    handleSubmit,
    handleEdit,
    resetForm,
    loading,
    updateFieldWithNameSync,
  } = useMaritalStatusPage();

  const isEditing = editingId !== null;

  const onSaveClick = async () => {
    await handleSubmit();
  };

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหาคำอธิบายสถานภาพ..."
      />
    </>
  );

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <SetupPageHeader
          title="Setup สถานภาพสมรส และคะแนน"
          subtitle="จัดการเกณฑ์การให้คะแนนตามสถานภาพและทรัพย์สิน"
          icon={TbSettings}
        />
      </div>

      <FormSection
        id="form-section"
        title={isEditing ? "แก้ไขข้อมูลสถานภาพ" : "เพิ่มข้อมูลสถานภาพใหม่"}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormInput
            label="รหัสสถานภาพ"
            placeholder="เช่น A, B, C"
            required
            value={formData.code}
            onChange={(val) => updateFieldWithNameSync("code", val as string)}
          />
          <FormInput
            label="คำอธิบายสถานะ"
            placeholder="เช่น โสด, สมรส"
            required
            value={formData.name}
            onChange={(val) => updateFieldWithNameSync("name", val as string)}
          />
          <FormInput
            label="คะแนน"
            type="number"
            placeholder="ระบุคะแนน"
            required
            value={formData.score === 0 ? "" : formData.score}
            onChange={(val) =>
              updateFieldWithNameSync("score", val === "" ? 0 : Number(val))
            }
          />
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t pt-6">
          <IsActive
            value={Boolean(formData.is_active ?? true)}
            onChange={(val) => updateFieldWithNameSync("is_active", val)}
          />

          <div className="flex items-center gap-3">
            <button
              onClick={onSaveClick}
              className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-primary-text px-8 py-2.5 rounded-xl font-bold transition-all shadow-lg"
            >
              <FiSave />
              {isEditing ? "อัปเดตข้อมูล" : "บันทึกข้อมูล"}
            </button>
            <button
              onClick={resetForm}
              className="flex items-center gap-2  hover:bg-gray-200 text-gray-600 px-6 py-2.5 rounded-xl font-bold transition-all"
            >
              <TbX />
              ยกเลิก
            </button>
          </div>
        </div>
      </FormSection>

      <DashboardMainTable<CtmMaritalStatusRecord>
        title="รายการข้อมูลสถานภาพ"
        icon={FiList}
        data={filteredItems}
        loading={loading}
        columns={
          [
            {
              header: "รหัสสถานภาพ",
              key: "code",
              className: "text-gray-900",
              headerClassName: "text-gray-700",
            },
            {
              header: "คำอธิบายสถานะ (เกณฑ์การแบ่ง)",
              key: "name",
              className: "text-gray-600",
              headerClassName: "text-gray-700",
              render: (item) => (
                <div className="flex items-center gap-2">
                  <span>{item.name}</span>
                  {!item.is_active && (
                    <span className="text-[10px] bg-red-100 text-red-500 px-2 py-0.5 rounded-full font-bold">
                      ปิดใช้งาน
                    </span>
                  )}
                </div>
              ),
            },
            {
              header: "คะแนน",
              key: "score",
              className: "",
              headerClassName: "text-gray-700",
              render: (item) => (
                <span className="font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-lg">
                  {item.score} คะแนน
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
              header: "อัพเดตล่าสุด",
              align: "center",
              width: "15%",
              render: (item) =>
                item.updated_at
                  ? new Date(item.updated_at).toLocaleString("th-TH")
                  : "-",
            },
            {
              header: "ผู้แก้ไข",
              align: "center",
              width: "15%",
              render: (item) => item.updated_by || "-",
            },
            {
              header: "จัดการ",
              className: "text-center",
              headerClassName: "text-gray-700",
              align: "center",
              width: "120px",
              render: (item) => (
                <div className="flex items-center justify-center gap-1">
                  <ActionButtons onEdit={() => handleEdit(item)} />
                </div>
              ),
            },
          ] satisfies ColumnDefinition<CtmMaritalStatusRecord>[]
        }
        emptyMessage="ไม่พบข้อมูลสถานภาพในระบบ"
        headerActions={headerActions}
      />
    </div>
  );
};

export default MaritalStatusPage;
