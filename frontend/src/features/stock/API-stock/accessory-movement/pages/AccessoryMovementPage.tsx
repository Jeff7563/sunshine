import React, { useState } from "react";
import { FaClockRotateLeft, FaArrowRight, FaRotate } from "react-icons/fa6";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useAccessoryMovement } from "../hooks/useAccessoryMovement";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const AccessoryMovementPage: React.FC = () => {
  const { movements, loading, refetch } = useAccessoryMovement();
  const [searchTerm, setSearchTerm] = useState("");

  const columns: ColumnDefinition<any>[] = [
    {
      header: "วัน-เวลา",
      key: "formatted_date",
      width: "15%",
    },
    {
      header: "ประเภท",
      key: "movement_type",
      render: (item) => (
        <span className={`px-2 py-1 rounded-md text-[10px] font-black tracking-widest uppercase ${
          item.movement_type === 'RECEIVE' ? 'bg-green-500 text-white' : 
          item.movement_type === 'TRANSFER' ? 'bg-blue-500 text-white' : 'bg-amber-500 text-white'
        }`}>
          {item.movement_type}
        </span>
      )
    },
    {
      header: "รายละเอียดของแถม",
      render: (item) => (
        <div>
          <p className="font-bold text-slate-800">{item.display_name}</p>
          <p className="text-[10px] text-slate-500">ยี่ห้อ: {item.brand_name}</p>
        </div>
      )
    },
    {
      header: "เส้นทางสต็อก",
      render: (item) => (
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">{item.source_name}</span>
          <FaArrowRight size={10} className="text-slate-300" />
          <span className="font-semibold text-brand-600">{item.destination_name}</span>
        </div>
      )
    },
    {
      header: "จำนวน",
      key: "quantity",
      align: "center",
      render: (item) => <span className="font-bold">{item.quantity.toLocaleString()} หน่วย</span>
    },
    {
        header: "สถานะรายการ",
        key: "status",
        align: "center",
        render: (item) => (
            <span className="text-green-600 text-xs font-bold">✓ {item.status}</span>
        )
    }
  ];

  const filteredData = movements.filter(item => 
    item.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.movement_type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="ประวัติการเคลื่อนไหวของแถม"
        subtitle="ตรวจสอบประวัติการรับเข้าและโอนย้ายของแถมทั้งหมดในระบบ"
        icon={FaClockRotateLeft}
      />

      <DashboardMainTable
        title="Movement Logs"
        icon={FaClockRotateLeft}
        columns={columns}
        data={filteredData}
        loading={loading}
        headerActions={
          <div className="flex gap-2">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสของแถม, ประเภท..."
            />
            <button
              onClick={() => refetch()}
              className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
            >
              <FaRotate className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        }
      />
    </div>
  );
};

export default AccessoryMovementPage;
