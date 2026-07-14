import { TbHome, TbX } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmResidentialTypeRecord } from "@/regionAPI/ctm/ctm_residential_type/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useResidentialTypePage } from "@/regionAPI/ctm/ctm_residential_type/useResidentialTypePage";

const ResidentialTypesPage = () => {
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
  } = useResidentialTypePage();

  const columns: ColumnDefinition<CtmResidentialTypeRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสลักษณะที่อยู่",
      key: "code",
      width: "25%",
    },
    {
      header: "คำอธิบายลักษณะที่อยู่อาศัย",
      key: "name",
      width: "30%",
    },
    {
      header: "คะแนน",
      key: "score",
      align: "center",
      width: "15%",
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
      width: "15%",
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
        placeholder="ค้นหารหัส, คำอธิบาย, คะแนน..."
      />
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ลักษณะที่อยู่อาศัย"
        subtitle="จัดการข้อมูลลักษณะที่อยู่อาศัยที่ใช้ในระบบ"
        icon={TbHome}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลลักษณะที่อยู่อาศัย"
            : "เพิ่มข้อมูลลักษณะที่อยู่อาศัยใหม่"
        }
        icon={TbHome}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <FormInput
            label="รหัสลักษณะที่อยู่"
            placeholder="ระบุรหัสลักษณะที่อยู่"
            value={formData.code}
            onChange={(value) =>
              setFormData({
                ...formData,
                code: String(value),
              })
            }
            required
          />
          <FormInput
            label="คำอธิบายลักษณะที่อยู่อาศัย"
            placeholder="ระบุคำอธิบายลักษณะที่อยู่อาศัย"
            value={formData.name}
            onChange={(value) =>
              setFormData({
                ...formData,
                name: String(value),
              })
            }
            required
          />
          <FormInput
            label="คะแนน"
            placeholder="ระบุคะแนน"
            type="number"
            value={formData.score === 0 ? '' : formData.score}
            onChange={(value) =>
              setFormData({ ...formData, score: value === '' ? 0 : Number(value) })
            }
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
        title="รายการข้อมูลลักษณะที่อยู่อาศัย"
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

export default ResidentialTypesPage;
