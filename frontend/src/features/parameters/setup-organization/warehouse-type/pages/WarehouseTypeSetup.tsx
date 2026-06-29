import { useState } from "react";
import { TbCategory } from "react-icons/tb";
import { FaWarehouse } from "react-icons/fa6";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';

import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import type { StWarehouseTypeRecord } from "@/regionAPI/st/st_warehouse_types/types";
import { useStWarehouseTypes } from "@/regionAPI/st/st_warehouse_types/hook";

interface WarehouseTypeFormState {
  type_code: string;
  type_name: string;
  is_active: boolean;
}

const EMPTY_FORM: WarehouseTypeFormState = {
  type_code: "",
  type_name: "",
  is_active: true,
};

const WarehouseTypeSetup = () => {
  const { data: types, createData, updateData, deleteData } = useStWarehouseTypes();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseTypeFormState>({ ...EMPTY_FORM });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const updateField = <K extends keyof WarehouseTypeFormState>(key: K, value: WarehouseTypeFormState[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleEdit = (item: StWarehouseTypeRecord) => {
    setEditingId(item.id);
    setFormData({
      type_code: item.type_code,
      type_name: item.type_name,
      is_active: item.is_active,
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("คุณแน่ใจหรือไม่ที่จะลบประเภทคลังนี้?")) return;
    await deleteData(id);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
  };

  const handleSubmit = async () => {
    if (!formData.type_code.trim() || !formData.type_name.trim()) {
      alert("กรุณาระบุรหัสและชื่อประเภทคลัง");
      return;
    }
    const payload = {
      type_code: formData.type_code.trim(),
      type_name: formData.type_name.trim(),
      is_active: formData.is_active,
    };
    if (editingId !== null) {
      await updateData(editingId, payload);
    } else {
      await createData(payload);
    }
    resetForm();
  };

  const filtered = types.filter(t =>
    !searchTerm ||
    t.type_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.type_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = filtered.length;
  const pagedItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const columns: ColumnDefinition<StWarehouseTypeRecord>[] = [
    { header: "รหัสประเภท", key: "type_code", width: "20%" },
    { header: "ชื่อประเภทคลัง", key: "type_name", width: "45%" },
    {
      header: "สถานะ",
      align: "center",
      width: "120px",
      render: (item) => (
        <span className={item.is_active ? "text-green-600" : "text-red-600"}>
          {item.is_active ? "เปิด" : "ปิด"}
        </span>
      ),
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

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าประเภทคลัง"
        subtitle="จัดการประเภทของคลังสินค้า"
        icon={FaWarehouse}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขประเภทคลัง" : "เพิ่มประเภทคลังใหม่"}
        icon={TbCategory}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="รหัสประเภท"
            placeholder="เช่น sale"
            required
            value={formData.type_code}
            onChange={(v) => updateField("type_code", v as string)}
          />
          <FormInput
            label="ชื่อประเภทคลัง"
            placeholder="เช่น คลังขาย"
            required
            value={formData.type_name}
            onChange={(v) => updateField("type_name", v as string)}
          />
        </div>
        <div className="mt-4">
          <IsActive
            value={formData.is_active}
            onChange={(v: boolean) => updateField("is_active", v)}
          />
        </div>
        <NotifySave
          editingId={editingId}
          onCancel={resetForm}
          onSubmit={handleSubmit}
          formData={formData}
        />
      </FormSection>

      <DashboardMainTable<StWarehouseTypeRecord>
        title="รายการประเภทคลัง"
        subtitle="ข้อมูลประเภทคลังทั้งหมด"
        icon={FaWarehouse}
        columns={columns}
        data={pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาด้วยรหัส, ชื่อ..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มประเภทคลังใหม่" />
            )}
          </>
        }
        pagination={{
          currentPage,
          totalItems,
          pageSize: PAGE_SIZE,
          onPageChange: setCurrentPage,
          onPageSizeChange: () => {},
          pageSizeOptions: [10, 20, 50],
        }}
      />
    </div>
  );
};

export default WarehouseTypeSetup;
