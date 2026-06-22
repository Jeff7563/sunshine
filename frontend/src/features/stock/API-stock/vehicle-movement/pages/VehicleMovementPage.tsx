import React from "react";
import { TbActivity } from "react-icons/tb";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useVehicleMovement } from "../hooks/useVehicleMovement";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const VehicleMovementPage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "วัน-เวลา", key: "formatted_date", width: "15%" },
    { header: "ประเภท", key: "movement_type", width: "12%" },
    { header: "เลขตัวถัง", key: "chassis_no" },
    { header: "ยี่ห้อ / รุ่น", key: "model_name" },
    { header: "ต้นทาง", key: "source_name" },
    { header: "ปลายทาง", key: "destination_name" },
    { header: "สถานะ", key: "status", align: "center" },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="ความเคลื่อนไหวรถ"
        subtitle="ประวัติการรับเข้าและโอนย้ายรถทั้งหมดในระบบ"
        icon={TbActivity}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลความเคลื่อนไหวรถ"
      />
    </div>
  );
};

export default VehicleMovementPage;
