import React, { useState, useMemo } from "react";
import { FaTruckMoving, FaPlus, FaTrash, FaFloppyDisk } from "react-icons/fa6";
import { FormSection } from "@/components/forms";
import { FormInput } from "@/features/stock/components/FormElements";
import SetupPageHeader from "@/features/parameters/shared/components/SetupPageHeader";
import { useVehicleReceive } from "../hooks/useVehicleReceive";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";

const VehicleReceivePage: React.FC = () => {
  const columns: ColumnDefinition<any>[] = [
    { header: "วัน-เวลา", key: "formatted_date", width: "15%" },
    { header: "เลขที่เอกสาร", key: "document_no", width: "15%" },
    { header: "เลขตัวถัง", key: "chassis_no" },
    { header: "ยี่ห้อ / รุ่น", key: "model_name" },
    { header: "คลังรับเข้า", key: "warehouse_name" },
    { header: "ผู้บันทึก", key: "created_by" },
    { header: "สถานะ", key: "status", align: "center" },
  ];

  return (
    <div className="space-y-6 p-4">
      <DashboardMainTable
        title="รับรถเข้าสต็อก (New)"
        subtitle="บันทึกรับรถเข้าคลังสินค้าผ่านระบบใหม่"
        icon={TbPackageImport}
        columns={columns}
        data={[]}
        loading={false}
        emptyMessage="ยังไม่มีข้อมูลการรับรถ"
      />
    </div>
  );
};

export default VehicleReceivePage;
