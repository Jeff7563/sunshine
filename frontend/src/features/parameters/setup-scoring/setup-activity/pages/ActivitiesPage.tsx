import { useEffect, useMemo, useState, useRef } from "react";
import { TbX, TbCalendarEvent } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useSlActivity } from "@/regionAPI/sl/sl_activity";
import type { SlActivityRecord, SlActivityUpsertPayload } from "@/regionAPI/sl/sl_activity/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "../../../shared/components/SearchFilter";
import { auditLogger, trackChanges } from "@/features/parameters/shared/utils/auditLogger";
import { useAuth } from '@/features/auth/hooks/useAuth';

interface ActivityFormData {
  code: string;
  name: string;
  score: number | string;
  remark: string;
  is_active: boolean;
}

const defaultFormData = (): ActivityFormData => ({
  code: "",
  name: "",
  score: "",
  remark: "",
  is_active: true,
});

const ActivitiesPage = () => {
  const { account } = useAuth();
  const { data, loading, error, createData, updateData, deleteData } = useSlActivity();
  const [items, setItems] = useState<SlActivityRecord[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<ActivityFormData>(defaultFormData());
  const [searchTerm, setSearchTerm] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const formSectionRef = useRef<HTMLDivElement>(null);
  
  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["code", "name", "remark"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    if (data) {
      setItems(data);
    }
  }, [data]);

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

  const validateForm = () => {
    if (!formData.code.trim() || !formData.name.trim() || formData.score === "") {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสกิจกรรม ชื่อกิจกรรม และคะแนนของกิจกรรม",
      );
      return false;
    }
    const scoreVal = Number(formData.score);
    if (Number.isNaN(scoreVal) || scoreVal < 0) {
      Alert.warning(
        "ข้อมูลไม่ถูกต้อง",
        "คะแนนต้องเป็นตัวเลขและมากกว่าหรือเท่ากับ 0",
      );
      return false;
    }
    return true;
  };

  const resetForm = () => {
    setFormData(defaultFormData());
    setEditingId(null);
  };

  const handleCancel = () => {
    resetForm();
    setShowForm(false);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const payload: SlActivityUpsertPayload = {
        code: formData.code.trim(),
        name: formData.name.trim(),
        score: Number(formData.score),
        remark: formData.remark.trim() || undefined,
        is_active: formData.is_active,
        company_os_id: account?.company_os_id ?? null,
      };

      if (editingId !== null) {
        await updateData(editingId, payload);
        const oldData = items.find(i => i.id === editingId);
        if (oldData) {
          const changes = [];
          if (oldData.code !== payload.code) changes.push({ field_name: 'code', field_label: 'รหัสกิจกรรม', old_value: oldData.code, new_value: payload.code });
          if (oldData.name !== payload.name) changes.push({ field_name: 'name', field_label: 'ชื่อกิจกรรม', old_value: oldData.name, new_value: payload.name });
          if (oldData.score !== payload.score) changes.push({ field_name: 'score', field_label: 'คะแนน', old_value: String(oldData.score), new_value: String(payload.score) });
          if (oldData.remark !== payload.remark) changes.push({ field_name: 'remark', field_label: 'หมายเหตุ', old_value: oldData.remark || '', new_value: payload.remark || '' });
          if (oldData.is_active !== payload.is_active) changes.push({ field_name: 'is_active', field_label: 'สถานะ', old_value: String(oldData.is_active), new_value: String(payload.is_active) });
          await auditLogger.logAction('UPDATE', 'SETUP_ACTIVITY', payload.code, 'แก้ไขข้อมูลกิจกรรม', changes, account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
        }
      } else {
        await createData(payload);
        await auditLogger.logAction('CREATE', 'SETUP_ACTIVITY', payload.code, 'สร้างข้อมูลกิจกรรมใหม่', trackChanges({}, payload, ['code', 'name', 'score', 'remark', 'is_active']), account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
      setShowForm(false);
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

  const handleEdit = (item: SlActivityRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      score: item.score,
      remark: item.remark || "",
      is_active: item.is_active,
    });
    setShowForm(true);
    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      const itemToDelete = items.find(i => i.id === id);
      await deleteData(id);
      if (itemToDelete) {
        await auditLogger.logAction('DELETE', 'SETUP_ACTIVITY', itemToDelete.code, 'ลบข้อมูลกิจกรรม', [], account?.acc_fname ? `${account.acc_fname} ${account.acc_lname || ''}`.trim() : account?.acc_user || 'System User');
      }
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
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="ค้นหารหัส, ชื่อกิจกรรม..."
        />
      </div>
      {!showForm && editingId === null && (
        <SetupAddButton onClick={() => setShowForm(true)} label="เพิ่มกิจกรรมใหม่" />
      )}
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

      {(showForm || editingId !== null) && (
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
              onClick={handleCancel}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TbX className="w-4 h-4" />
              ยกเลิก
            </button>
          </div>
        </FormSection>
      )}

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
