import React, { useState } from "react";
import { FaGift, FaRotate } from "react-icons/fa6";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useAccessoryBalance } from "../hooks/useAccessoryBalance";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const AccessoryBalancePage: React.FC = () => {
  const { balances, loading, refetch } = useAccessoryBalance();
  const [searchTerm, setSearchTerm] = useState("");

  const columns: ColumnDefinition<any>[] = [
    {
      header: "คลังสินค้า",
      key: "warehouse_name",
      width: "25%",
    },
    {
      header: "รหัสของแถม",
      key: "accessory_code",
      width: "25%",
    },
    {
      header: "ยี่ห้อสินค้า",
      key: "brand_name",
    },
    {
      header: "จำนวนคงเหลือ",
      key: "quantity",
      align: "right",
      render: (item) => (
        <span className="font-bold text-slate-800">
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
    item.accessory_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.brand_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.warehouse_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="สต็อกของแถมคงเหลือ"
        subtitle="ตรวจสอบจำนวนของแถมแยกตามคลังและยี่ห้อ"
        icon={FaGift}
      />

      <DashboardMainTable
        title="รายการของแถมในสต็อก"
        columns={columns}
        data={filteredData}
        loading={loading}
        headerActions={
          <div className="flex gap-2">
            <SearchFilter
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="ค้นหารหัสของแถม, คลัง..."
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

export default AccessoryBalancePage;
