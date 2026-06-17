import React, { useState } from "react";
import { FaWrench, FaRotate, FaBoxesStacked } from "react-icons/fa6";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useSparePartBalance } from "../hooks/useSparePartBalance";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const SparePartBalancePage: React.FC = () => {
  const { balances, loading, refetch } = useSparePartBalance();
  const [searchTerm, setSearchTerm] = useState("");

  const columns: ColumnDefinition<any>[] = [
    {
      header: "คลังสินค้า",
      key: "warehouse_name",
      width: "20%",
    },
    {
      header: "รหัสอะไหล่",
      key: "part_code",
      width: "20%",
    },
    {
      header: "ยี่ห้อ",
      key: "brand_name",
    },
    {
      header: "เกรด",
      key: "grade_name",
      align: "center",
      render: (item) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
          {item.grade_name}
        </span>
      )
    },
    {
      header: "จำนวนคงเหลือ",
      key: "quantity",
      align: "right",
      render: (item) => (
        <span className={`font-bold text-lg ${item.quantity <= 5 ? 'text-red-500' : 'text-slate-800'}`}>
          {item.quantity.toLocaleString()}
        </span>
      )
    },
    {
      header: "สถานะ",
      key: "status",
      align: "center",
      render: (item) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
          item.status === 'INSTOCK' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
        }`}>
          {item.status}
        </span>
      )
    }
  ];

  const filteredData = balances.filter(item => 
    item.part_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.brand_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.warehouse_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="สต็อกอะไหล่คงเหลือ"
        subtitle="ตรวจสอบจำนวนอะไหล่แยกตามคลังและเกรดสินค้า"
        icon={FaWrench}
      />

      {/* Summary Cards (Optional - for clean look) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
           <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
              <FaBoxesStacked size={20} />
           </div>
           <div>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total SKU</p>
              <p className="text-2xl font-black text-slate-800">{balances.length}</p>
           </div>
        </div>
      </div>

      <DashboardMainTable
        title="รายการอะไหล่ในสต็อก"
        columns={columns}
        data={filteredData}
        loading={loading}
        headerActions={
          <div className="flex gap-2">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสอะไหล่, ยี่ห้อ..."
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

export default SparePartBalancePage;
