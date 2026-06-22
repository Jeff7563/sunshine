import React from "react";
import { FaWarehouse, FaPlus, FaRotate } from "react-icons/fa6";
import { 
  DashboardMainTable, 
} from "@/components";
import { FormSection } from "@/components/forms";
import { FormInput } from "@/features/stock/components/FormElements";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import NotifySave from "@/components/notifysave/NotifySave";
import ActionButtons from "@/features/parameters/shared/components/ActionButtons";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import IsActive from "@/features/parameters/shared/components/IsActive";
import { useWarehouseSetup } from "../hooks/useWarehouseSetup";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const WarehousePage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "รหัสคลัง", key: "warehouse_code", width: "12%" },
    { header: "ชื่อคลังสินค้า", key: "warehouse_name" },
    { header: "สาขา", key: "branch_name" },
    { header: "ที่อยู่", key: "address" },
    { header: "ประเภท", key: "type", align: "center" },
    { header: "สถานะ", key: "is_active", align: "center" },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="จัดการคลังสินค้า"
        subtitle="ตั้งค่าและบริหารจัดการคลังสินค้าในระบบ"
        icon={FaWarehouse}
      />

      {/* Form Section */}
      {(isFormOpen || editingId !== null) && (
        <FormSection
          title={editingId !== null ? "แก้ไขคลังสินค้า" : "เพิ่มคลังสินค้าใหม่"}
          icon={FaWarehouse}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormInput
              label="รหัสคลังสินค้า"
              placeholder="เช่น WH001"
              value={formData.warehouse_code}
              onChange={(v) => updateField("warehouse_code", v as string)}
              required
            />
            <FormInput
              label="ชื่อคลังสินค้า"
              placeholder="เช่น คลังรถใหม่สำนักงานใหญ่"
              value={formData.warehouse_name}
              onChange={(v) => updateField("warehouse_name", v as string)}
              required
            />
            <FormInput
              type="select"
              label="ประเภทคลัง"
              value={formData.warehouse_type}
              onChange={(v) => updateField("warehouse_type", v as string)}
              options={[
                { label: "คลังหลัก (MAIN)", value: "MAIN" },
                { label: "คลังย่อย (SUB)", value: "SUB" },
                { label: "คลังพักสินค้า (TEMP)", value: "TEMP" },
              ]}
            />
            <FormInput
              label="รหัสสาขา (Branch Code)"
              placeholder="เช่น HQ"
              value={formData.branch_code}
              onChange={(v) => updateField("branch_code", v as string)}
            />
            <div className="md:col-span-2">
              <FormInput
                label="สถานที่ตั้ง/หมายเหตุ"
                placeholder="ระบุที่อยู่คลังสินค้าหรือข้อมูลเพิ่มเติม"
                value={formData.location_text}
                onChange={(v) => updateField("location_text", v as string)}
              />
            </div>
            <div className="flex items-center h-full pt-6">
              <IsActive
                value={formData.is_active ?? true}
                onChange={(v) => updateField("is_active", v)}
              />
            </div>
          </div>

          <NotifySave
            editingId={editingId}
            onCancel={resetForm}
            onSubmit={handleSubmit}
            formData={formData}
          />
        </FormSection>
      )}

      {/* Table Section */}
      <DashboardMainTable
        title="รายการคลังสินค้าทั้งหมด"
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลคลังสินค้า"
      />
    </div>
  );
};

export default WarehousePage;
