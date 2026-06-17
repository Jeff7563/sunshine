import React from "react";
import { FaRightLeft, FaArrowRight, FaWarehouse } from "react-icons/fa6";
import { 
  DashboardMainTable 
} from "@/components";
import { FormInput } from "@/features/stock/components/FormElements";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import { useVehicleTransfer } from "../hooks/useVehicleTransfer";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";
import type { ColumnDefinition } from "@/components/data-display/DashboardMainTable";

const VehicleTransferPage: React.FC = () => {
  const {
    sourceWarehouseId,
    setSourceWarehouseId,
    destinationWarehouseId,
    setDestinationWarehouseId,
    availableVehicles,
    executeTransfer,
    isSubmitting,
    loading,
    warehouses
  } = useVehicleTransfer();

  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();

  const columns: ColumnDefinition<any>[] = [
    {
      header: "เลขตัวถัง",
      key: "chassis_number",
      width: "25%",
    },
    {
      header: "ยี่ห้อ / รุ่น",
      render: (item) => {
        const brand = brands.find(b => b.id === item.brand_id)?.name || "-";
        const model = models.find(m => m.id === item.model_id)?.name || "-";
        return (
          <div>
            <p className="font-bold">{brand}</p>
            <p className="text-xs text-slate-500">{model}</p>
          </div>
        );
      }
    },
    {
      header: "สถานะปัจจุบัน",
      key: "status",
      align: "center",
      render: (item) => (
        <span className="px-2 py-1 rounded bg-blue-50 text-blue-600 text-xs font-bold">
          {item.status}
        </span>
      )
    },
    {
      header: "โอนย้าย",
      align: "center",
      width: "150px",
      render: (item) => (
        <button
          onClick={() => executeTransfer(item.chassis_number)}
          disabled={isSubmitting || !destinationWarehouseId}
          className="flex items-center gap-2 px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white rounded-lg text-sm font-bold transition-all disabled:opacity-50"
        >
          <FaArrowRight /> โอนไปปลายทาง
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="โอนย้ายรถระหว่างคลัง"
        subtitle="ย้ายสต็อกรถจากคลังหนึ่งไปอีกคลังหนึ่ง"
        icon={FaRightLeft}
      />

      {/* Warehouse Selection Bar */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row items-center gap-8">
          
          <div className="flex-1 w-full">
            <FormInput
              type="select"
              label="1. คลังสินค้าต้นทาง"
              value={sourceWarehouseId}
              onChange={(v) => setSourceWarehouseId(Number(v))}
              options={[
                { label: "-- เลือกคลังต้นทาง --", value: "" },
                ...warehouses.map(w => ({ label: w.warehouse_name, value: w.id }))
              ]}
              icon={<FaWarehouse className="text-slate-400" />}
            />
          </div>

          <div className="hidden md:block pt-4 text-slate-300">
            <FaArrowRight size={24} />
          </div>

          <div className="flex-1 w-full">
            <FormInput
              type="select"
              label="2. คลังสินค้าปลายทาง"
              value={destinationWarehouseId}
              onChange={(v) => setDestinationWarehouseId(Number(v))}
              options={[
                { label: "-- เลือกคลังปลายทาง --", value: "" },
                ...warehouses.map(w => ({ label: w.warehouse_name, value: w.id }))
              ]}
              icon={<FaWarehouse className="text-brand-500" />}
            />
          </div>

        </div>
      </div>

      {/* Stock Table */}
      <DashboardMainTable
        title={sourceWarehouseId ? `รายการรถในคลังต้นทาง` : "กรุณาเลือกคลังต้นทางเพื่อดูรายการรถ"}
        columns={columns}
        data={availableVehicles}
        loading={loading}
        emptyMessage="ไม่พบรถที่สามารถโอนย้ายได้ในคลังนี้"
      />
    </div>
  );
};

export default VehicleTransferPage;
