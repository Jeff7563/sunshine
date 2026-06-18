import React from "react";
import { TbArrowsExchange } from "react-icons/tb";
import { FaArrowRight } from "react-icons/fa6";
import { DashboardMainTable } from "@/components";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const SparePartMovementPage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "วัน-เวลา", key: "formatted_date", width: "15%" },
    {
      header: "ประเภท",
      key: "movement_type",
      render: (item) => (
        <span
          className={`px-2 py-1 rounded-md text-[10px] font-black tracking-widest uppercase ${
            item.movement_type === "RECEIVE"
              ? "bg-green-500 text-white"
              : item.movement_type === "TRANSFER"
              ? "bg-blue-500 text-white"
              : "bg-amber-500 text-white"
          }`}
        >
          {item.movement_type}
        </span>
      ),
    },
    {
      header: "รายละเอียดอะไหล่",
      render: (item) => (
        <div>
          <p className="font-bold text-slate-800">{item.part_name}</p>
          <p className="text-[10px] text-slate-500">รหัส: {item.part_code}</p>
        </div>
      ),
    },
    {
      header: "เส้นทางสต็อก",
      render: (item) => (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">{item.source_name}</span>
          <FaArrowRight size={10} className="text-slate-300" />
          <span className="font-semibold text-primary-600">{item.destination_name}</span>
        </div>
      ),
    },
    {
      header: "จำนวน",
      key: "quantity",
      align: "center",
      render: (item) => (
        <span className="font-bold">{(item.quantity ?? 0).toLocaleString()} หน่วย</span>
      ),
    },
    {
      header: "สถานะรายการ",
      key: "status",
      align: "center",
      render: (item) => (
        <span className="text-green-600 text-xs font-bold">✓ {item.status}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="ความเคลื่อนไหวอะไหล่"
        subtitle="ตรวจสอบประวัติการรับเข้าและโอนย้ายอะไหล่ทั้งหมดในระบบ"
        icon={TbArrowsExchange}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลความเคลื่อนไหวอะไหล่"
      />
    </div>
  );
};

export default SparePartMovementPage;
