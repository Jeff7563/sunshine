import { useEffect, useMemo, useState } from "react";
import { TbX, TbId } from "react-icons/tb";
import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import { FaListUl } from "react-icons/fa6";
import { Alert } from "../../../../../utils/sweetalert";

import FormInput from "../../../shared/components/FormInput";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import { DashboardMainTable } from '@/components';
import { filterItems } from "../../../shared/utils/filterUtils";
import { useCtmCardCitizenType } from "@/regionAPI/ctm/ctm_card_citizen_type/hook";
import type {
  CtmCardCitizenTypeRecord as IdentificationCardItem,
  CtmCardCitizenTypeUpsertPayload as IdentificationCardFormData,
} from "@/regionAPI/ctm/ctm_card_citizen_type/types";
import type { ColumnDefinition  } from '@/components';
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

const defaultFormData: IdentificationCardFormData = {
  citizen_type_code: "",
  citizen_type_name: "",
};

const IdentificationCardsPage = () => {
  const { data, loading, error, createItem, updateItem, deleteItem } = useCtmCardCitizenType();
  const [items, setItems] = useState<IdentificationCardItem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<IdentificationCardFormData>(defaultFormData);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["citizen_type_code", "citizen_type_name"],
      }),
    [items, searchTerm],
  );

  useEffect(() => {
    setItems(data);
  }, [data]);

  const columns: ColumnDefinition<IdentificationCardItem>[] = [
    {
      header: "รหัสประเภทบัตร",
      key: "citizen_type_code",
      width: "25%",
    },
    {
      header: "ชื่อประเภทบัตร",
      key: "citizen_type_name",
      width: "55%",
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
    if (!formData.citizen_type_code.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกรหัสประเภทบัตร");
      return false;
    }
    if (!formData.citizen_type_name.trim()) {
      Alert.warning("ข้อมูลไม่ครบถ้วน", "กรุณากรอกชื่อประเภทบัตร");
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
          if (oldData.citizen_type_code !== formData.citizen_type_code) changes.push({ field_name: 'citizen_type_code', field_label: 'รหัสประเภทบัตร', old_value: oldData.citizen_type_code, new_value: formData.citizen_type_code });
          if (oldData.citizen_type_name !== formData.citizen_type_name) changes.push({ field_name: 'citizen_type_name', field_label: 'ชื่อประเภทบัตร', old_value: oldData.citizen_type_name, new_value: formData.citizen_type_name });
          await auditLogger.logAction('UPDATE', 'SETUP_CARD_CITIZEN_TYPE', formData.citizen_type_code || String(editingId), 'แก้ไขประเภทบัตรประจำตัว', changes);
        }
      } else {
        await createItem(formData);
        await auditLogger.logAction('CREATE', 'SETUP_CARD_CITIZEN_TYPE', formData.citizen_type_code || formData.citizen_type_name, 'สร้างประเภทบัตรประจำตัวใหม่', []);
      }

      await Alert.success(
        editingId !== null ? "อัพเดตสำเร็จ" : "บันทึกสำเร็จ",
        editingId !== null
          ? "ข้อมูลถูกอัพเดตเรียบร้อยแล้ว"
          : "ข้อมูลถูกบันทึกเรียบร้อยแล้ว",
      );

      resetForm();
    } catch (err) {
      console.error("Error saving identification card:", err);
      await Alert.error(
        "บันทึกไม่สำเร็จ",
        err instanceof Error
          ? err.message
          : "ไม่สามารถบันทึกข้อมูลบัตรประจำตัวได้",
      );
    }
  };

  const handleEdit = (item: IdentificationCardItem) => {
    setEditingId(item.id);
    setFormData({
      citizen_type_code: item.citizen_type_code,
      citizen_type_name: item.citizen_type_name,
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
        await auditLogger.logAction('DELETE', 'SETUP_CARD_CITIZEN_TYPE', itemToDelete.citizen_type_code || String(id), 'ลบประเภทบัตรประจำตัว', []);
      }
      // data will be updated by the hook
      await Alert.success("ลบสำเร็จ", "ข้อมูลถูกลบเรียบร้อยแล้ว");
    } catch (err) {
      console.error("Error deleting identification card:", err);
      await Alert.error(
        "ลบไม่สำเร็จ",
        err instanceof Error ? err.message : "ไม่สามารถลบข้อมูลบัตรประจำตัวได้",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ประเภทบัตรประจำตัว"
        subtitle="จัดการข้อมูลประเภทบัตรประจำตัวที่ใช้ในระบบ"
        icon={TbId}
      />

      {(showForm || editingId !== null) && (
        <FormSection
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
              value={formData.citizen_type_code}
              onChange={(value) =>
                setFormData({ ...formData, citizen_type_code: String(value) })
              }
              required
            />
            <FormInput
              label="ชื่อประเภทบัตร"
              placeholder="เช่น บัตรประชาชนไทย"
              value={formData.citizen_type_name}
              onChange={(value) =>
                setFormData({ ...formData, citizen_type_name: String(value) })
              }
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
      )}

      <DashboardMainTable<IdentificationCardItem>
        title="รายการประเภทบัตรประจำตัว"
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
              placeholder="ค้นหารหัส หรือชื่อประเภทบัตร..."
            />
            {!showForm && editingId === null && (
              <SetupAddButton onClick={() => setShowForm(true)} />
            )}
          </>
        }
      />
    </div>
  );
};

export default IdentificationCardsPage;


