import React, { useState } from "react";
import { FaMotorcycle, FaRotate, FaFilter } from "react-icons/fa6";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useVehicleBalance } from "../hooks/useVehicleBalance";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const VehicleBalancePage: React.FC = () => {
  const { balances, loading, refetch, master } = useVehicleBalance();
  const [searchTerm, setSearchTerm] = useState("");

  const columns: ColumnDefinition<any>[] = [
    {
      header: "คลังสินค้า",
      key: "warehouse_name",
      width: "15%",
    },
    {
      header: "ยี่ห้อ",
      key: "brand_name",
      width: "10%",
    },
    {
      header: "รุ่นรถ",
      key: "model_name",
    },
    {
      header: "สี",
      key: "color_name",
      width: "10%",
    },
    {
      header: "หมายเลขตัวถัง",
      key: "chassis_number",
    },
    {
      header: "หมายเลขเครื่อง",
      key: "engine_number",
    },
    {
      header: "จำนวน",
      key: "quantity",
      align: "right",
      render: (item) => <span className="font-bold">{item.quantity}</span>
    },
    {
      header: "สถานะ",
      key: "display_status",
      align: "center",
      render: (item) => (
        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
          item.status === 'AVAILABLE' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {item.display_status}
        </span>
      )
    }
  ];

  // ค้นหาข้อมูลในตาราง
  const filteredData = balances.filter(item => 
    item.chassis_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.engine_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.model_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.warehouse_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="รายงานยอดรถคงเหลือ"
        subtitle="ตรวจสอบจำนวนรถแยกตามคลังและสถานะ"
        icon={FaMotorcycle}
      />

      <DashboardMainTable
        title="รายการรถในสต็อก"
        columns={columns}
        data={filteredData}
        loading={loading}
        headerActions={
          <div className="flex gap-2">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหาเลขถัง, รุ่น, คลัง..."
            />
            <button
              onClick={() => refetch()}
              className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
              title="รีเฟรชข้อมูล"
            >
              <FaRotate className={loading ? "animate-spin" : ""} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg">
              <FaFilter />
              ตัวกรองขั้นสูง
            </button>
          </div>
        }
      />
    </div>
  );
};

export default VehicleBalancePage;
