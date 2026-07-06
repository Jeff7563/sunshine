import { useRef } from "react";
import { TbX, TbCalendarEvent } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";

import FormInput from "@/components/setup/FormInput";
import IsActive from "@/components/setup/IsActive";
import SetupPageHeader from "@/components/setup/SetupPageHeader";
import FormSection from "@/components/setup/FormSection";
import { DashboardMainTable } from '@/components';
import type { SlActivityRecord } from "@/regionAPI/sl/sl_activity/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/components/setup/ActionButtons";
import SearchFilter from "@/components/setup/SearchFilter";
import { useActivityPage } from "@/regionAPI/sl/sl_activity/useActivityPage";

const ActivitiesPage = () => {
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
  } = useActivityPage();

  const columns: ColumnDefinition<SlActivityRecord>[] = [
    {
      header: "รหัสกิจกรรม",
      key: "code",
      width: "20%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-100 text-primary-700">
          {item.code}
        </span>
      ),
    },
    {
      header: "ชื่อกิจกรรม",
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
      header: "หมายเหตุ",
      key: "remark",
      width: "20%",
      render: (item) => item.remark || "-",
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
      width: "120px",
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
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อกิจกรรม..."
        />
      </div>
      </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กิจกรรมและคะแนน"
        subtitle="จัดการข้อมูลกิจกรรมและคะแนนที่ใช้ในระบบ"
        icon={TbCalendarEvent}
      />

      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-700 text-sm">
          เกิดข้อผิดพลาด: {error}
        </div>
      )}

      <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขข้อมูลกิจกรรม" : "เพิ่มข้อมูลกิจกรรมใหม่"
          }
          icon={TbCalendarEvent}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end relative">
            <div>
              <FormInput
                label="รหัสกิจกรรม"
                placeholder="ระบุรหัสกิจกรรม"
                value={formData.code}
                onChange={(value) =>
                  setFormData({ ...formData, code: String(value) })
                }
                required
              />
            </div>

            <div>
              <FormInput
                label="ชื่อกิจกรรม"
                placeholder="ระบุชื่อกิจกรรม"
                value={formData.name}
                onChange={(value) =>
                  setFormData({ ...formData, name: String(value) })
                }
                required
              />
            </div>

            <div>
              <FormInput
                label="คะแนน"
                placeholder="ระบุคะแนน เช่น 10"
                value={formData.score === 0 ? "" : formData.score}
                type="number"
                onChange={(value) =>
                  setFormData({ ...formData, score: value === "" ? 0 : Number(value) })
                }
                required
              />
            </div>

            <div className="md:col-span-2">
              <FormInput
                label="หมายเหตุ / รายละเอียดเพิ่มเติม"
                placeholder="ระบุรายละเอียดเพิ่มเติมเกี่ยวกับกิจกรรมนี้..."
                value={formData.remark}
                onChange={(value) =>
                  setFormData({ ...formData, remark: String(value) })
                }
              />
            </div>

            <div className="flex items-center h-11">
              <IsActive
                value={formData.is_active}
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

      <DashboardMainTable<SlActivityRecord>
        title="รายการกิจกรรมและคะแนน"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={filteredItems}
        loading={loading}
        headerActions={headerActions}
      />
    </div>
  );
};

export default ActivitiesPage;
