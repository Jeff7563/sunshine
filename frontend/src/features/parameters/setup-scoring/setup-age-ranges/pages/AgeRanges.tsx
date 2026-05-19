import { useEffect, useMemo, useState } from "react";
import { TbEdit, TbTrash, TbPlus, TbX, TbCalendarUser } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useAgeRange } from "../hooks/useAgeRange";
import { ageRangeApi } from "../services/ageRangeApi";
import type {
  AgeRangeItem,
  AgeRangeFormData,
  AgeRangeFormState,
} from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: AgeRangeFormState = {
  age_group_code: "",
  age_from: "",
  age_to: "",
  score: "",
  is_active: true,
};

const AgeRanges = () => {
  const { data, loading, error } = useAgeRange();
  const [items, setItems] = useState<AgeRangeItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<AgeRangeFormState>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["age_group_code"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<AgeRangeItem>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสกลุ่มอายุ",
      key: "age_group_code",
      width: "20%",
      render: (item) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700">
          {item.age_group_code}
        </span>
      ),
    },
    {
      header: "อายุตั้งแต่ (ปี)",
      key: "age_from",
      width: "20%",
      align: "right",
    },
    {
      header: "ถึงอายุ (ปี)",
      key: "age_to",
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
      header: "จัดการ",
      align: "center",
      width: "10%",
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

  const checkOverlap = (
    from: number,
    to: number,
    excludeId?: number,
  ): boolean => {
    return items.some((item) => {
      if (excludeId !== undefined && item.id === excludeId) return false;
      return from <= item.age_to && to >= item.age_from;
    });
  };

  const toApiPayload = (): AgeRangeFormData => ({
    age_group_code: formData.age_group_code,
    age_from: Number(formData.age_from),
    age_to: Number(formData.age_to),
    score: Number(formData.score),
  });

  const validateForm = (): boolean => {
    const from = Number(formData.age_from);
    const to = Number(formData.age_to);
    const score = Number(formData.score);

    // if (!formData.age_group_code.trim()) {
    //   Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอกรหัสกลุ่มอายุ');
    //   return false;
    // }

    if (
      formData.age_from === "" ||
      formData.age_to === "" ||
      formData.score === ""
    ) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกข้อมูลให้ครบถ้วน");
      return false;
    }

    if (from < 0 || to < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "อายุต้องไม่ติดลบ");
      return false;
    }

    if (from >= to) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "อายุตั้งแต่ต้องน้อยกว่าถึงอายุ");
      return false;
    }

    if (score < 0) {
      Alert.warning("ข้อมูลไม่ถูกต้อง", "คะแนนต้องไม่ติดลบ");
      return false;
    }

    if (checkOverlap(from, to, editingId ?? undefined)) {
      Alert.warning(
        "ช่วงอายุซ้อนทับ",
        "ช่วงอายุที่ระบุซ้อนทับกับช่วงที่มีอยู่เดิม กรุณาตรวจสอบอายุตั้งแต่และถึงอายุอีกครั้ง",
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

    try {
      const payload = toApiPayload();
      if (editingId !== null) {
        const updated = await ageRangeApi.update(editingId, payload);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await ageRangeApi.create(payload);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลช่วงอายุถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลช่วงอายุถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving age range:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลช่วงอายุได้",
      );
    }
  };

  const handleEdit = (item: AgeRangeItem) => {
    setEditingId(item.id);
    setFormData({
      age_group_code: item.age_group_code,
      age_from: item.age_from,
      age_to: item.age_to,
      score: item.score,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (id: number, value: boolean) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const payload: AgeRangeFormData = {
      age_group_code: item.age_group_code,
      age_from: item.age_from,
      age_to: item.age_to,
      score: item.score,
      is_active: value,
    };

    try {
      const updated = await ageRangeApi.update(id, payload);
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
      await ageRangeApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลช่วงอายุถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting age range:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลช่วงอายุได้",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="แฟ้มช่วงอายุและคะแนน"
        subtitle="จัดการข้อมูลช่วงอายุและคะแนนสำหรับการประเมินในระบบ"
        icon={TbCalendarUser}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขข้อมูลช่วงอายุ"
              : "เพิ่มข้อมูลช่วงอายุใหม่"
          }
          icon={TbCalendarUser}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <FormInput
              label="อายุตั้งแต่ (ปี)"
              placeholder="ระบุอายุเริ่มต้น"
              type="number"
              value={formData.age_from}
              onChange={(value) =>
                setFormData({ ...formData, age_from: value })
              }
              required
            />
            <FormInput
              label="ถึงอายุ (ปี)"
              placeholder="ระบุอายุสิ้นสุด"
              type="number"
              value={formData.age_to}
              onChange={(value) => setFormData({ ...formData, age_to: value })}
              required
            />
            <FormInput
              label="คะแนน"
              placeholder="ระบุคะแนน"
              type="number"
              value={formData.score}
              onChange={(value) => setFormData({ ...formData, score: value })}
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
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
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
      )}

      <DashboardMainTable
        title="รายการช่วงอายุและคะแนน"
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
              placeholder="ค้นหารหัสกลุ่มอายุ..."
            />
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
        }
      />
    </div>
  );
};

export default AgeRanges;
