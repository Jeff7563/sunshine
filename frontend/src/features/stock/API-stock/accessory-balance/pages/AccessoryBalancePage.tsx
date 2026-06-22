import React from "react";
import { TbGift } from "react-icons/tb";
import { DashboardMainTable } from "@/components";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import SearchFilter from "@/features/parameters/shared/components/SearchFilter";
import { useAccessoryBalance } from "../hooks/useAccessoryBalance";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const AccessoryBalancePage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "รหัสของแถม", key: "accessory_code", width: "12%" },
    { header: "ชื่อของแถม", key: "display_name" },
    { header: "ยี่ห้อ", key: "brand_name" },
    { header: "คลังสินค้า", key: "warehouse_name" },
    { header: "หน่วย", key: "unit", align: "center" },
    {
      header: "ยอดคงเหลือ",
      key: "balance",
      align: "center",
      render: (item) => (
        <span className="font-bold text-primary-600">
          {(item.balance ?? 0).toLocaleString()} หน่วย
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="สต็อกของแถมคงเหลือ"
        subtitle="ยอดคงเหลือของแถมในแต่ละคลังสินค้า"
        icon={TbGift}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลสต็อกของแถม"
      />
    </div>
  );
};

export default AccessoryBalancePage;
