import { useRef } from "react";
import { TbX, TbBuilding } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmCollateralRecord } from "@/regionAPI/ctm/ctm_collateral/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useCollateralPage } from "@/regionAPI/ctm/ctm_collateral/useCollateralPage";

const CollateralsPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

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
    isSaving,
  } = useCollateralPage();

  const columns: ColumnDefinition<CtmCollateralRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสหลักทรัพย์",
      key: "code",
      width: "20%",
    },
    {
      header: "คำอธิบายหลักทรัพย์",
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
          {item.score ?? "-"}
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
        placeholder="ค้นหาคำอธิบายหลักทรัพย์..."
      />
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="หลักทรัพย์"
        subtitle="จัดการข้อมูลหลักทรัพย์ที่ใช้ในระบบ"
        icon={TbBuilding}
      />

      <FormSection
        ref={formSectionRef}
        title={
          editingId !== null
            ? "แก้ไขข้อมูลหลักทรัพย์"
            : "เพิ่มข้อมูลหลักทรัพย์ใหม่"
        }
        icon={TbBuilding}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          <FormInput
            label="รหัสหลักทรัพย์"
            placeholder="ระบุรหัสหลักทรัพย์"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />

          <FormInput
            label="คำอธิบายหลักทรัพย์"
            placeholder="ระบุคำอธิบายหลักทรัพย์"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />
          <FormInput
            label="คะแนน"
            placeholder="ระบุคะแนน"
            type="number"
            value={formData.score === 0 ? '' : formData.score}
            onChange={(value) =>
              setFormData({
                ...formData,
                score: value === "" ? 0 : Number(value),
              })
            }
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
            disabled={isSaving}
            className="flex items-center gap-2 bg-primary-500 text-primary-text px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving
              ? "กำลังบันทึก..."
              : editingId !== null
                ? "บันทึกการแก้ไข"
                : "บันทึกข้อมูล"}
          </button>
          <button
            onClick={resetForm}
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <TbX className="w-4 h-4" />
            ยกเลิก
          </button>
        </div>
      </FormSection>

      <DashboardMainTable
        title="รายการหลักทรัพย์"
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

export default CollateralsPage;
