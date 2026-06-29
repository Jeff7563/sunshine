import { useState, useEffect } from "react";
import { TbBuildingWarehouse } from "react-icons/tb";
import { FaWarehouse } from "react-icons/fa6";

import FormInput from "../../../shared/components/FormInput";
import FormSection from "../../../shared/components/FormSection";
import SearchFilter from "../../../shared/components/SearchFilter";
import SetupPageHeader from "../../../shared/components/SetupPageHeader";
import IsActive from "../../../shared/components/IsActive";
import { DashboardMainTable, LookupInput } from '@/components';
import type { ColumnDefinition } from '@/components';

import SetupAddButton from "@/features/parameters/shared/components/SetupAddButton";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";

import type { StWarehouseRecord } from "@/regionAPI/st/st_warehouses/types";
import type { OgBranchRecord } from "@/regionAPI/og/og_branch/types";
import { useStWarehouses } from "@/regionAPI/st/st_warehouses/hook";
import { useStWarehouseTypes, useQuickAddWarehouseType } from "@/regionAPI/st/st_warehouse_types/hook";
import { useOgBranch } from "@/regionAPI";
import { useAuth } from "@/features/auth/hooks/useAuth";

interface WarehouseFormState {
  og_branch_id: number | null;
  branch_code: string;
  branch_name: string;
  warehouse_code: string;
  warehouse_name: string;
  location_text: string;
  warehouse_type: string;
  is_active: boolean;
}

const EMPTY_FORM: WarehouseFormState = {
  og_branch_id: null,
  branch_code: "",
  branch_name: "",
  warehouse_code: "",
  warehouse_name: "",
  location_text: "",
  warehouse_type: "",
  is_active: true,
};

const WarehouseSetup = () => {
  const { account } = useAuth();
  const { data: warehouses, createData, updateData, deleteData } = useStWarehouses();
  const { data: warehouseTypes, refetch: refetchWarehouseTypes } = useStWarehouseTypes();
  const quickAddType = useQuickAddWarehouseType((typeCode) => {
    refetchWarehouseTypes();
    updateField("warehouse_type", typeCode);
  });
  const { data: branches } = useOgBranch();

  const warehouseTypeOptions = warehouseTypes
    .filter(t => t.is_active)
    .map(t => ({ value: t.type_code, label: t.type_name }));

  const warehouseTypeLabel = (value: string) =>
    warehouseTypes.find(t => t.type_code === value)?.type_name ?? value;

  const branchFromToken = (): Pick<WarehouseFormState, "og_branch_id" | "branch_code" | "branch_name"> => ({
    og_branch_id: account?.branch_id ?? null,
    branch_code: account?.branch_code ?? "",
    branch_name: account?.branch_name ?? "",
  });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseFormState>({ ...EMPTY_FORM, ...branchFromToken() });

  useEffect(() => {
    if (!editingId && account?.branch_id) {
      setFormData(prev => ({ ...prev, ...branchFromToken() }));
    }
  }, [account?.branch_id]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const updateField = <K extends keyof WarehouseFormState>(key: K, value: WarehouseFormState[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleEdit = (item: StWarehouseRecord) => {
    setEditingId(item.id);
    setFormData({
      og_branch_id: item.og_branch_id,
      branch_code: item.branch_code,
      branch_name: item.branch_name,
      warehouse_code: item.warehouse_code,
      warehouse_name: item.warehouse_name,
      location_text: item.location_text || "",
      warehouse_type: item.warehouse_type || "",
      is_active: item.is_active ?? true,
    });
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("คุณแน่ใจหรือไม่ที่จะลบคลังสินค้านี้?")) return;
    await deleteData(id);
  };

  const resetForm = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM, ...branchFromToken() });
  };

  const handleSubmit = async () => {
    if (!formData.warehouse_code.trim() || !formData.warehouse_name.trim()) {
      alert("กรุณาระบุรหัสคลังและชื่อคลังสินค้า");
      return;
    }
    const payload = {
      warehouse_code: formData.warehouse_code.trim(),
      warehouse_name: formData.warehouse_name.trim(),
      main_warehouse_id: 0,
      og_branch_id: formData.og_branch_id,
      branch_code: formData.branch_code,
      branch_name: formData.branch_name,
      location_text: formData.location_text.trim(),
      warehouse_type: formData.warehouse_type,
      is_active: formData.is_active,
    };
    if (editingId !== null) {
      await updateData(editingId, payload);
    } else {
      await createData(payload);
    }
    resetForm();
  };

  const filtered = warehouses.filter(w =>
    !searchTerm ||
    w.warehouse_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.branch_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = filtered.length;
  const pagedItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const columns: ColumnDefinition<StWarehouseRecord>[] = [
    { header: "รหัสคลัง", key: "warehouse_code", width: "15%" },
    { header: "ชื่อคลังสินค้า", key: "warehouse_name", width: "25%" },
    {
      header: "สาขาที่สังกัด",
      key: "branch_name",
      width: "25%",
      render: (item) => item.branch_name || "-",
    },
    {
      header: "ประเภทคลัง",
      key: "warehouse_type",
      width: "15%",
      render: (item) => warehouseTypeLabel(item.warehouse_type),
    },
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

  const getBranchDisplay = (og_branch_id: number | null) => {
    if (!og_branch_id) return "";
    const b = branches.find(b => b.og_branch_id === og_branch_id);
    if (b) return `${b.og_branch_code} - ${b.og_branch_name}`;
    if (formData.branch_name) {
      return formData.branch_code
        ? `${formData.branch_code} - ${formData.branch_name}`
        : formData.branch_name;
    }
    return "";
  };

  return (
    <div className="space-y-6">
      <SetupPageHeader
        title="ตั้งค่าคลังสินค้า"
        subtitle="จัดการและตั้งค่าข้อมูลคลังสินค้าของคุณ"
        icon={FaWarehouse}
      />

      <FormSection
        id="form-section"
        title={editingId !== null ? "แก้ไขข้อมูลคลังสินค้า" : "เพิ่มคลังสินค้าใหม่"}
        icon={TbBuildingWarehouse}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LookupInput
            label="สาขา"
            placeholder="เลือกสาขา..."
            required
            value={String(formData.og_branch_id ?? "")}
            displayValue={getBranchDisplay(formData.og_branch_id)}
            onSelect={(item: OgBranchRecord) => {
              updateField("og_branch_id", item.og_branch_id);
              updateField("branch_code", item.og_branch_code);
              updateField("branch_name", item.og_branch_name);
            }}
            onChange={() => {}}
            lookupTitle="สาขา"
            lookupColumns={[
              { key: "og_branch_code", label: "รหัสสาขา", width: "30%" },
              { key: "og_branch_name", label: "ชื่อสาขา", width: "70%" },
            ]}
            lookupData={branches.filter(b => b.og_branch_status !== false)}
          />
          <FormInput
            label="รหัสคลัง"
            placeholder="เช่น W01"
            required
            value={formData.warehouse_code}
            onChange={(v) => updateField("warehouse_code", v as string)}
          />
          <FormInput
            label="ชื่อคลังสินค้า"
            placeholder="เช่น คลัง 1"
            required
            value={formData.warehouse_name}
            onChange={(v) => updateField("warehouse_name", v as string)}
          />
          <FormInput
            label="ที่ตั้ง"
            placeholder="ระบุที่ตั้งคลัง"
            value={formData.location_text}
            onChange={(v) => updateField("location_text", v as string)}
          />
          <FormInput
            label="ประเภทคลัง"
            type="select"
            required
            value={formData.warehouse_type}
            onChange={(v) => updateField("warehouse_type", v as string)}
            options={[{ value: "", label: "-- เลือกประเภทคลัง --" }, ...warehouseTypeOptions]}
            onAdd={quickAddType.openModal}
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

      <DashboardMainTable<StWarehouseRecord>
        title="รายการคลังสินค้า"
        subtitle="ข้อมูลคลังสินค้าทั้งหมด"
        icon={FaWarehouse}
        columns={columns}
        data={pagedItems}
        emptyMessage={searchTerm ? "ไม่พบข้อมูลที่ค้นหา" : "ไม่พบข้อมูล"}
        headerActions={
          <>
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาด้วยรหัส, ชื่อ, สาขา..."
            />
            {editingId !== null && (
              <SetupAddButton onClick={resetForm} label="เพิ่มคลังสินค้าใหม่" />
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

      {/* Quick-add ประเภทคลัง */}
      {quickAddType.open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={quickAddType.closeModal}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 text-lg font-bold text-slate-800">เพิ่มประเภทคลังใหม่</h3>
            <div className="space-y-4">
              <FormInput
                label="รหัสประเภท"
                placeholder="เช่น sale"
                required
                value={quickAddType.form.type_code}
                onChange={(v) => quickAddType.updateForm("type_code", v as string)}
              />
              <FormInput
                label="ชื่อประเภทคลัง"
                placeholder="เช่น คลังขาย"
                required
                value={quickAddType.form.type_name}
                onChange={(v) => quickAddType.updateForm("type_name", v as string)}
              />
            </div>
            {quickAddType.error && (
              <p className="mt-3 text-sm text-red-600">{quickAddType.error}</p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={quickAddType.closeModal}
                disabled={quickAddType.saving}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={quickAddType.submit}
                disabled={quickAddType.saving}
                className="rounded-xl bg-primary-500 px-4 py-2 text-sm font-bold text-white hover:bg-primary-600 disabled:opacity-50"
              >
                {quickAddType.saving ? "กำลังบันทึก..." : "บันทึก"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseSetup;
