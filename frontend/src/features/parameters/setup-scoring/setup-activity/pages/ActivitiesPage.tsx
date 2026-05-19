import { useEffect, useMemo, useState, useRef } from "react";
import { TbEdit, TbX, TbTrash, TbPlus, TbCalendarEvent } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useActivity } from "../hooks/useActivity";
import { activityApi } from "../services/activityApi";
import type { ActivityFormData, ActivityItem } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: ActivityFormData = {
  activity_code: "",
  name: "",
  description: "",
  start_time: "",
  end_time: "",
  is_active: true,
};

const ActivitiesPage = () => {
  const { data, loading } = useActivity();
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<ActivityFormData>(defaultFormData);
  const [searchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["activity_code", "name", "description"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<ActivityItem>[] = [
    {
      header: "รหัสกิจกรรม",
      key: "activity_code",
      width: "15%",
    },
    {
      header: "ชื่อ",
      key: "name",
      width: "20%",
    },
    {
      header: "คำอธิบาย",
      key: "description",
      width: "25%",
    },
    {
      header: "ช่วงเวลา",
      align: "center",
      width: "15%",
      render: (item) => (
        <span className="text-sm text-gray-600">
          {item.start_time} - {item.end_time}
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
      width: "15%",
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(item);
            }}
            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
            title="แก้ไข"
          >
            <TbEdit className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(item.id);
            }}
            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
            title="ลบ"
          >
            <TbTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const validateForm = () => {
    if (
      !formData.activity_code.trim() ||
      !formData.name.trim() ||
      !formData.start_time ||
      !formData.end_time
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสกิจกรรม ชื่อ และช่วงเวลา",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      if (editingId !== null) {
        const updated = await activityApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await activityApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving activity:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลกิจกรรมได้",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item: ActivityItem) => {
    setEditingId(item.id);
    setFormData({
      activity_code: item.activity_code,
      name: item.name,
      description: item.description,
      start_time: item.start_time,
      end_time: item.end_time,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: ActivityFormData = {
      ...item,
      is_active: value,
    };

    try {
      const updated = await activityApi.update(id, payload);
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await activityApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting activity:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลกิจกรรมได้",
      );
    }
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          เพิ่มข้อมูล
        </button>
      )}
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="กิจกรรม"
        subtitle="จัดการข้อมูลกิจกรรมที่ใช้ในระบบ"
        icon={TbCalendarEvent}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          ref={formSectionRef}
          title={
            editingId !== null ? "แก้ไขข้อมูลกิจกรรม" : "เพิ่มข้อมูลกิจกรรมใหม่"
          }
          icon={TbCalendarEvent}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสกิจกรรม"
              placeholder="ระบุรหัสกิจกรรม"
              value={formData.activity_code}
              onChange={(value) =>
                setFormData({ ...formData, activity_code: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อ"
              placeholder="ระบุชื่อกิจกรรม"
              value={formData.name}
              onChange={(value) =>
                setFormData({ ...formData, name: String(value) })
              }
              required
            />
            <FormInput
              label="ช่วงเวลาเริ่ม"
              type="time"
              value={formData.start_time}
              onChange={(value) =>
                setFormData({ ...formData, start_time: String(value) })
              }
              required
            />
            <FormInput
              label="ช่วงเวลาสิ้นสุด"
              type="time"
              value={formData.end_time}
              onChange={(value) =>
                setFormData({ ...formData, end_time: String(value) })
              }
              required
            />
            <FormInput
              label="คำอธิบาย"
              placeholder="ระบุคำอธิบาย"
              value={formData.description}
              onChange={(value) =>
                setFormData({ ...formData, description: String(value) })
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
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
      )}

      <DashboardMainTable
        title="รายการกิจกรรม"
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
