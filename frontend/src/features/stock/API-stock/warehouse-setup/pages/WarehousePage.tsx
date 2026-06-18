import React from "react";
import { TbBuildingWarehouse } from "react-icons/tb";
import { DashboardMainTable } from "@/components";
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
        subtitle="ตั้งค่าและจัดการคลังสินค้าทั้งหมดในระบบ"
        icon={TbBuildingWarehouse}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลคลังสินค้า"
      />
    </div>
  );
};

export default WarehousePage;
