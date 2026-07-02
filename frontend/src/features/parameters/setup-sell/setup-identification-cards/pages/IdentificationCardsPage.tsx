import { useRef } from "react";
import { TbX, TbId } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmIdentificationCardTypeRecord } from "@/regionAPI/ctm/ctm_identification_card_type/types";
import type { ColumnDefinition } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useIdentificationCardTypePage } from "@/regionAPI/ctm/ctm_identification_card_type/useIdentificationCardTypePage";

const IdentificationCardsPage = () => {
  const formSectionRef = useRef<HTMLDivElement>(null);

  const {
    editingId,
    formData,
    updateField,
    filteredItems,
    handleSubmit,
    handleEdit,
    handleDelete,
    resetForm,
    loading,
    error,
    searchTerm,
    setSearchTerm,
  } = useIdentificationCardTypePage();

  const handleEditWithScroll = (item: CtmIdentificationCardTypeRecord) => {
    handleEdit(item);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const columns: ColumnDefinition<CtmIdentificationCardTypeRecord>[] = [
    {
      header: "รหัสประเภทบัตร",
      key: "code",
      width: "25%",
    },
    {
      header: "ชื่อประเภทบัตร",
      key: "name",
      width: "55%",
    },
    {
      header: "จัดการ",
      align: "center",
      width: "20%",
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
        title="ประเภทบัตรประจำตัว"
        subtitle="จัดการข้อมูลประเภทบัตรประจำตัวที่ใช้ในระบบ"
        icon={TbId}
      />

      <FormSection
        ref={formSectionRef}
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลบัตรประจำตัว"
            : "เพิ่มข้อมูลบัตรประจำตัวใหม่"
        }
        icon={TbId}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="รหัสประเภทบัตร"
            placeholder="เช่น THAICARD, PassportCARD"
            value={formData.code}
            onChange={(value) => updateField("code", String(value))}
            required
          />
          <FormInput
            label="ชื่อประเภทบัตร"
            placeholder="เช่น บัตรประชาชนไทย"
            value={formData.name}
            onChange={(value) => updateField("name", String(value))}
            required
          />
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

      <DashboardMainTable<CtmIdentificationCardTypeRecord>
        title="รายการประเภทบัตรประจำตัว"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={
          <SearchFilter
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="ค้นหารหัส หรือชื่อประเภทบัตร..."
          />
        }
      />
    </div>
  );
};

export default IdentificationCardsPage;
