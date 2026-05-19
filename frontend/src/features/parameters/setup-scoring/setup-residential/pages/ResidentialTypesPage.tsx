import { useEffect, useMemo, useState } from "react";
import { TbEdit, TbHome, TbPlus, TbTrash, TbX } from "react-icons/tb";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import DashboardMainTable from "../../../../../components/DashboardMainTable";
import { filterItems } from "../../../shared/utils/filterUtils";
import { useResidentialTypes } from "../hooks/useResidentialTypes";
import { residentialTypesApi } from "../services/residentialTypesApi";
import type { ResidentialTypeFormData, ResidentialTypeItem } from "../types";
import type { ColumnDefinition } from "../../../../../components/DashboardMainTable";

const defaultFormData: ResidentialTypeFormData = {
  residential_type_code: "",
  residential_type_description: "",
  score: "",
  is_active: true,
};

const ResidentialTypesPage = () => {
  const { data, loading, error } = useResidentialTypes();
  const [items, setItems] = useState<ResidentialTypeItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] =
    useState<ResidentialTypeFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: [
          "residential_type_code",
          "residential_type_description",
          "score",
        ],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    if (!data.length) return;
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<ResidentialTypeItem>[] = [
    {
      header: "รหัสลักษณะที่อยู่",
      key: "residential_type_code",
      width: "25%",
    },
    {
      header: "คำอธิบายลักษณะที่อยู่อาศัย",
      key: "residential_type_description",
      width: "30%",
    },
    {
      header: "คะแนน",
      key: "score",
      align: "center",
      width: "15%",
    },
    {
      header: "สถานะ",
      align: "center",
      width: "15%",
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
              handleDelete(item.residential_type_code);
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
      !formData.residential_type_code.trim() ||
      !formData.residential_type_description.trim()
    ) {
      Alert.warning(
        "ข้อมูลไม่ครบถ้วน",
        "กรุณากรอกรหัสลักษณะที่อยู่และคำอธิบายลักษณะที่อยู่อาศัย",
      );
      return false;
    }

    if (formData.score === "" || Number.isNaN(Number(formData.score))) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกคะแนนลักษณะที่อยู่อาศัย");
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

    const payload: ResidentialTypeFormData = {
      residential_type_code: formData.residential_type_code.trim(),
      residential_type_description:
        formData.residential_type_description.trim(),
      score: Number(formData.score),
      is_active: formData.is_active ?? true,
    };

    try {
      if (editingId !== null) {
        const updated = await residentialTypesApi.update(editingId, payload);
        setItems((prev) =>
          prev.map((item) =>
            item.residential_type_code === editingId ? updated : item,
          ),
        );
      } else {
        const created = await residentialTypesApi.create(payload);
        setItems((prev) => [...prev, created]);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลลักษณะที่อยู่อาศัยถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลลักษณะที่อยู่อาศัยถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving residential type:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลลักษณะที่อยู่อาศัยได้",
      );
    }
  };

  const handleEdit = (item: ResidentialTypeItem) => {
    setEditingId(item.residential_type_code);
    setFormData({
      residential_type_code: item.residential_type_code,
      residential_type_description: item.residential_type_description,
      score: item.score,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleToggleActive = async (code: string, value: boolean) => {
    const item = items.find((i) => i.residential_type_code === code);
    if (!item) return;
    const payload: ResidentialTypeFormData = {
      residential_type_code: item.residential_type_code,
      residential_type_description: item.residential_type_description,
      score: item.score,
      is_active: value,
    };
    try {
      const updated = await residentialTypesApi.update(code, payload);
      setItems((prev) =>
        prev.map((it) => (it.residential_type_code === code ? updated : it)),
      );
      await Alert.success("อัพเดตสถานะ", "สถานะถูกอัพเดตเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error toggling active:", err);
      await Alert.error(
        "อัพเดตสถานะไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถอัพเดตสถานะได้",
      );
    }
  };

  const handleDelete = async (residentialTypeCode: string) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      await residentialTypesApi.delete(residentialTypeCode);
      setItems((prev) =>
        prev.filter(
          (item) => item.residential_type_code !== residentialTypeCode,
        ),
      );
      await Alert.success(
        "ลบสำเร็จ",
        "ข้อมูลลักษณะที่อยู่อาศัยถูกลบเรียบร้อยแล้ว",
      );
    } catch (err) {
      console.error("Error deleting residential type:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถลบข้อมูลลักษณะที่อยู่อาศัยได้",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ลักษณะที่อยู่อาศัย"
        subtitle="จัดการข้อมูลลักษณะที่อยู่อาศัยที่ใช้ในระบบ"
        icon={TbHome}
      />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={
            editingId !== null
              ? "แก้ไขข้อมูลลักษณะที่อยู่อาศัย"
              : "เพิ่มข้อมูลลักษณะที่อยู่อาศัยใหม่"
          }
          icon={TbHome}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="รหัสลักษณะที่อยู่"
              placeholder="ระบุรหัสลักษณะที่อยู่"
              value={formData.residential_type_code}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  residential_type_code: String(value),
                })
              }
              required
            />
            <FormInput
              label="คำอธิบายลักษณะที่อยู่อาศัย"
              placeholder="ระบุคำอธิบายลักษณะที่อยู่อาศัย"
              value={formData.residential_type_description}
              onChange={(value) =>
                setFormData({
                  ...formData,
                  residential_type_description: String(value),
                })
              }
              required
            />
            <FormInput
              label="คะแนน"
              placeholder="ระบุคะแนน"
              type="number"
              value={formData.score}
              onChange={(value) =>
                setFormData({ ...formData, score: value as number | "" })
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
        title="รายการข้อมูลลักษณะที่อยู่อาศัย"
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
              placeholder="ค้นหารหัส, คำอธิบาย, คะแนน..."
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

export default ResidentialTypesPage;
