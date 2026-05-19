import { useEffect, useMemo, useState } from "react";
import { TbEdit, TbTrash, TbPlus, TbX, TbFlag } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useNationality } from "../hooks/useNationality";
import { nationalityApi } from "../services/nationalityApi";
import type { NationalityItem, NationalityFormData } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: NationalityFormData = {
  nationality_name: "",
  is_active: true,
};

const NationalityPage = () => {
  const { data, loading, error } = useNationality();
  const [items, setItems] = useState<NationalityItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<NationalityFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["nationality_name"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<NationalityItem>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "ชื่อสัญชาติ",
      key: "nationality_name",
      width: "50%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "20%",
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
      width: "20%",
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
    if (!formData.nationality_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อสัญชาติ");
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
      if (editingId !== null) {
        const updated = await nationalityApi.update(editingId, formData);
        setItems((prev) =>
          prev.map((item) => (item.id === editingId ? updated : item)),
        );
      } else {
        const created = await nationalityApi.create(formData);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลสัญชาติถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลสัญชาติถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving nationality:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถบันทึกข้อมูลสัญชาติได้",
      );
    }
  };

  const handleEdit = (item: NationalityItem) => {
    setEditingId(item.id);
    setFormData({
      nationality_name: item.nationality_name,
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
    const payload: NationalityFormData = {
      nationality_name: item.nationality_name,
      is_active: value,
    };
    try {
      const updated = await nationalityApi.update(id, payload);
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
      await nationalityApi.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      await Alert.success("ลบสำเร็จ", "ข้อมูลสัญชาติถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting nationality:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลสัญชาติได้",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="สัญชาติ"
        subtitle="จัดการข้อมูลสัญชาติที่ใช้ในระบบ"
        icon={TbFlag}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null ? "แก้ไขข้อมูลสัญชาติ" : "เพิ่มข้อมูลสัญชาติใหม่"
          }
          icon={TbFlag}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="ชื่อสัญชาติ"
              placeholder="ระบุชื่อสัญชาติ"
              value={formData.nationality_name}
              onChange={(value) =>
                setFormData({ nationality_name: String(value) })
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
        title="รายการข้อมูลสัญชาติ"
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
              placeholder="ค้นหาชื่อสัญชาติ..."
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

export default NationalityPage;
