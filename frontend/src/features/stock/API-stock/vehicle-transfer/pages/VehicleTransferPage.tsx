import React from "react";
import { TbArrowsTransferDown } from "react-icons/tb";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const VehicleTransferPage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "วัน-เวลา", key: "formatted_date", width: "15%" },
    { header: "เลขที่ใบโอน", key: "document_no", width: "15%" },
    { header: "เลขตัวถัง", key: "chassis_no" },
    { header: "ยี่ห้อ / รุ่น", key: "model_name" },
    { header: "ต้นทาง", key: "source_name" },
    { header: "ปลายทาง", key: "destination_name" },
    { header: "สถานะ", key: "status", align: "center" },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="โอนย้ายรถ (New)"
        subtitle="บันทึกการโอนย้ายรถระหว่างคลังผ่านระบบใหม่"
        icon={TbArrowsTransferDown}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลการโอนย้ายรถ"
      />
    </div>
  );
};

export default VehicleTransferPage;
