import { TbX, TbCalendarUser } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmAgeRangeRecord } from "@/regionAPI/ctm/ctm_age_range/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useAgeRangePage } from "@/regionAPI/ctm/ctm_age_range/useAgeRangePage";

const AgeRanges = () => {
  const {
    editingId,
    formData,
    setFormData,
    searchTerm,
    setSearchTerm,
    filteredItems,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
  } = useAgeRangePage();

  const columns: ColumnDefinition<CtmAgeRangeRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสกลุ่มอายุ",
      key: "code",
      width: "15%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
          {item.code}
        </span>
      ),
    },
    {
      header: "คำอธิบายกลุ่มอายุ",
      key: "name",
      width: "25%",
    },
    {
      header: "อายุตั้งแต่ (ปี)",
      key: "min_age",
      width: "20%",
      align: "right",
    },
    {
      header: "ถึงอายุ (ปี)",
      key: "max_age",
      width: "20%",
      align: "right",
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
      render: (item) => item.updated_at ? new Date(item.updated_at).toLocaleString('th-TH') : '-',
    },
    {
      header: "ผู้แก้ไข",
      align: "center",
      width: "15%",
      render: (item) => item.updated_by || '-',
    },
    {
      header: "จัดการ",
      align: "center",
      width: "10%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const headerActions = (
    <>
      <SearchFilter
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="ค้นหารหัสกลุ่มอายุ..."
      />
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แฟ้มช่วงอายุและคะแนน"
        subtitle="จัดการข้อมูลช่วงอายุและคะแนนสำหรับการประเมินในระบบ"
        icon={TbCalendarUser}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลช่วงอายุ"
            : "เพิ่มข้อมูลช่วงอายุใหม่"
        }
        icon={TbCalendarUser}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

          <FormInput
            label="รหัสกลุ่มอายุ"
            placeholder="ระบุรหัสกลุ่มอายุ"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />

          <FormInput
            label="คำอธิบายกลุ่มอายุ"
            placeholder="ระบุคำอธิบาย"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />

          <FormInput
            label="อายุตั้งแต่ (ปี)"
            placeholder="ระบุอายุเริ่มต้น"
            type="number"
            value={formData.min_age === 0 ? '' : formData.min_age}
            onChange={(value) =>
              setFormData({ ...formData, min_age: value === '' ? 0 : Number(value) })
            }
            required
          />
          <FormInput
            label="ถึงอายุ (ปี)"
            placeholder="ระบุอายุสิ้นสุด"
            type="number"
            value={formData.max_age === 0 ? '' : formData.max_age}
            onChange={(value) => setFormData({ ...formData, max_age: value === '' ? 0 : Number(value) })}
            required
          />
          <FormInput
            label="คะแนน"
            placeholder="ระบุคะแนน"
            type="number"
            value={formData.score === 0 ? '' : formData.score}
            onChange={(value) => setFormData({ ...formData, score: value === '' ? 0 : Number(value) })}
            required
          />
          <div className="flex items-center">
            <IsActive
              value={Boolean(formData.is_active ?? true)}
              onChange={(v) => setFormData({ ...formData, is_active: v })}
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
        title="รายการช่วงอายุและคะแนน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={headerActions}
      />
    </div>
  );
};

export default AgeRanges;
