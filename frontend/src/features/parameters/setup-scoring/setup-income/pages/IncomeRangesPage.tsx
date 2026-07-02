import { TbX, TbCurrencyBaht } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import SearchFilter from "@/components/setup/SearchFilter";
import { DashboardMainTable } from '@/components';
import type { CtmIncomeRangeRecord } from "@/regionAPI/ctm/ctm_income_range/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import { useIncomeRangePage } from "@/regionAPI/ctm/ctm_income_range/useIncomeRangePage";

const formatNumber = (value: number) =>
  value.toLocaleString("th-TH", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const IncomeRangesPage = () => {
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
  } = useIncomeRangePage();

  const columns: ColumnDefinition<CtmIncomeRangeRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสกลุ่มรายได้",
      key: "code",
      width: "15%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
          {item.code}
        </span>
      ),
    },
    {
      header: "คำอธิบายกลุ่มรายได้",
      key: "name",
      width: "25%",
    },
    {
      header: "รายได้ตั้งแต่ (บาท)",
      key: "min_income",
      width: "20%",
      align: "right",
      render: (item) => formatNumber(item.min_income ?? 0),
    },
    {
      header: "ถึงรายได้ (บาท)",
      key: "max_income",
      width: "20%",
      align: "right",
      render: (item) => formatNumber(item.max_income ?? 0),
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

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แฟ้มช่วงรายได้และคะแนน"
        subtitle="จัดการข้อมูลช่วงรายได้และคะแนนสำหรับการประเมินในระบบ"
        icon={TbCurrencyBaht}
      />

      <FormSection
        id="form-section"
        title={
          editingId !== null
            ? "แก้ไขข้อมูลช่วงรายได้"
            : "เพิ่มข้อมูลช่วงรายได้ใหม่"
        }
        icon={TbCurrencyBaht}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <FormInput
            label="รหัสกลุ่มรายได้"
            placeholder="ระบุรหัสกลุ่มรายได้"
            type="text"
            value={formData.code}
            onChange={(value) =>
              setFormData({ ...formData, code: String(value) })
            }
            required
          />
          <FormInput
            label="คำอธิบายกลุ่มรายได้"
            placeholder="ระบุคำอธิบาย"
            type="text"
            value={formData.name}
            onChange={(value) =>
              setFormData({ ...formData, name: String(value) })
            }
            required
          />
          <FormInput
            label="รายได้ตั้งแต่ (บาท)"
            placeholder="ระบุรายได้เริ่มต้น"
            type="number"
            value={formData.min_income === 0 ? '' : formData.min_income}
            onChange={(value) =>
              setFormData({ ...formData, min_income: value === '' ? 0 : Number(value) })
            }
            required
          />
          <FormInput
            label="ถึงรายได้ (บาท)"
            placeholder="ระบุรายได้สิ้นสุด"
            type="number"
            value={formData.max_income === 0 ? '' : formData.max_income}
            onChange={(value) =>
              setFormData({ ...formData, max_income: value === '' ? 0 : Number(value) })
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
          <div className="flex items-center h-full mt-6 md:mt-0">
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
        title="รายการช่วงรายได้และคะแนน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        error={error}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสกลุ่มรายได้..."
            />
            </>
        }
      />
    </div>
  );
};

export default IncomeRangesPage;
