import { TbSettings, TbX } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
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

const MaritalStatusPage = () => {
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

  const columns: ColumnDefinition<CtmMaritalStatusRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสสถานภาพ",
      key: "code",
      width: "15%",
    },
    {
      header: "คำอธิบายสถานะ (เกณฑ์การแบ่ง)",
      key: "name",
      width: "25%",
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
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons onEdit={() => handleEdit(item)} />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="Setup สถานภาพสมรส และคะแนน"
        subtitle="จัดการเกณฑ์การให้คะแนนตามสถานภาพและทรัพย์สิน"
        icon={TbSettings}
      />

      <FormSection
        id="form-section"
        title={isEditing ? "แก้ไขข้อมูลสถานภาพ" : "เพิ่มข้อมูลสถานภาพใหม่"}
        icon={TbSettings}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          <div className="flex items-center h-full mt-6 md:mt-0">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(val) => updateFieldWithNameSync("is_active", val)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
          <button
            onClick={() => void handleSubmit()}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
          >
            {isEditing ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}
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
        title="รายการข้อมูลสถานภาพ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        data={filteredItems}
        loading={loading}
        columns={columns}
        emptyMessage="ไม่พบข้อมูลสถานภาพในระบบ"
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหาคำอธิบายสถานภาพ..."
          />
        }
      />
    </div>
  );
};

export default MaritalStatusPage;
