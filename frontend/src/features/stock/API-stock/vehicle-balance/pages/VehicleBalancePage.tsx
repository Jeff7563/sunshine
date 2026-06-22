import React from "react";
import { TbCar } from "react-icons/tb";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useVehicleBalance } from "../hooks/useVehicleBalance";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const VehicleBalancePage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "รหัสรถ", key: "vehicle_code", width: "15%" },
    { header: "ยี่ห้อ / รุ่น", key: "model_name" },
    { header: "เลขตัวถัง", key: "chassis_no" },
    { header: "คลังสินค้า", key: "warehouse_name" },
    { header: "สถานะ", key: "status", align: "center" },
    {
      header: "ยอดคงเหลือ",
      key: "balance",
      align: "center",
      render: (item) => (
        <span className="font-bold text-primary-600">
          {(item.balance ?? 0).toLocaleString()} คัน
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="สต็อกรถคงเหลือ"
        subtitle="ยอดคงเหลือรถในแต่ละคลังสินค้า"
        icon={TbCar}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลสต็อกรถ"
      />
    </div>
  );
};

export default VehicleBalancePage;
