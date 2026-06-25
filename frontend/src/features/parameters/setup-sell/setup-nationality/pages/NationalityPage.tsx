import { useEffect, useMemo, useState } from "react";
import { TbX, TbFlag } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import IsActive from "../../../shared/components/IsActive";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCtmNationality } from "@/regionAPI/ctm/ctm_nationality";
import type { CtmNationalityRecord, CtmNationalityUpsertPayload } from "@/regionAPI/ctm/ctm_nationality/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

const defaultFormData: CtmNationalityUpsertPayload = {
  code: "",
  name: "",
  is_active: true,
};

const NationalityPage = () => {
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmNationality();
  const [items, setItems] = useState<CtmNationalityRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CtmNationalityUpsertPayload>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["name", "code"],
      }),
    [items, searchTerm],
  );

  // Reset to page 1 whenever the search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<CtmNationalityRecord>[] = [
    {
      header: "ลำดับ",
      key: "id",
      width: "10%",
      render: (_item, index) => index + 1,
    },
    {
      header: "รหัสสัญชาติ",
      key: "code",
      width: "20%",
    },
    {
      header: "ชื่อสัญชาติ",
      key: "name",
      width: "30%",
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
      width: "20%",
      render: (item) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const validateForm = () => {
    if (!formData.code.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสสัญชาติ");
      return false;
    }
    if (!formData.name.trim()) {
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
        await updateItem(editingId, formData);
        const oldData = items.find(i => i.id === editingId);
        if (oldData) {
          const changes = [];
          if (oldData.code !== formData.code) changes.push({ field_name: 'code', field_label: 'รหัสสัญชาติ', old_value: oldData.code, new_value: formData.code });
          if (oldData.name !== formData.name) changes.push({ field_name: 'name', field_label: 'ชื่อสัญชาติ', old_value: oldData.name, new_value: formData.name });
          if (oldData.is_active !== formData.is_active) changes.push({ field_name: 'is_active', field_label: 'สถานะ', old_value: String(oldData.is_active), new_value: String(formData.is_active) });
          await auditLogger.logAction('UPDATE', 'SETUP_NATIONALITY', formData.code || String(editingId), 'แก้ไขสัญชาติ', changes);
        }
      } else {
        await createItem(formData);
        await auditLogger.logAction('CREATE', 'SETUP_NATIONALITY', formData.code || formData.name, 'สร้างสัญชาติใหม่', []);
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

  const handleEdit = (item: CtmNationalityRecord) => {
    setEditingId(item.id);
    setFormData({
      code: item.code,
      name: item.name,
      score: item.score,
      remark: item.remark,
      is_active: item.is_active ?? true,
    });
    setShowForm(true);
    document
      .getElementById("form-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete(
      "คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?",
      "ยืนยันการลบ",
    );

    if (!result.isConfirmed) return;

    try {
      const itemToDelete = items.find(i => i.id === id);
      await deleteItem(id);
      if (itemToDelete) {
        await auditLogger.logAction('DELETE', 'SETUP_NATIONALITY', itemToDelete.code || String(id), 'ลบสัญชาติ', []);
      }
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
              label="รหัสสัญชาติ"
              placeholder="ระบุรหัสสัญชาติ"
              value={formData.code}
              onChange={(value) =>
                setFormData({ ...formData, code: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อสัญชาติ"
              placeholder="ระบุชื่อสัญชาติ"
              value={formData.name}
              onChange={(value) =>
                setFormData({ ...formData, name: String(value) })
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
      )}

      <DashboardMainTable
        title="รายการข้อมูลสัญชาติ"
        subtitle={`${filteredItems.length} รายการ`}
        icon={FaListUl}
        columns={columns}
        data={pagedItems}
        loading={loading}
        error={error}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาชื่อ หรือ รหัสสัญชาติ..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
        }}
      />
    </div>
  );
};

export default NationalityPage;
