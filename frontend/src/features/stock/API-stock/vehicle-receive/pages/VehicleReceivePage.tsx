import React, { useState, useMemo } from "react";
import { FaTruckMoving, FaPlus, FaTrash, FaFloppyDisk } from "react-icons/fa6";
import { FormSection } from "@/components/forms";
import { FormInput } from "@/features/stock/components/FormElements";
import SetupPageHeader from "@/features/parameters/setup-product/shared/components/SetupPageHeader";
import { useVehicleReceive } from "../hooks/useVehicleReceive";
import { usePdProductBrand } from "@/regionAPI/pd/pd_product_brand/hook";
import { usePdProductModel } from "@/regionAPI/pd/pd_product_model/hook";

const VehicleReceivePage: React.FC = () => {
  const { 
    warehouseId, 
    setWarehouseId, 
    items, 
    addItem, 
    removeItem, 
    submitReceive, 
    isSubmitting,
    masterData 
  } = useVehicleReceive();

  // สำหรับ Form รับเข้าตัวใหม่
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | "">("");
  const [chassis, setChassis] = useState("");
  const [engine, setEngine] = useState("");

  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();

  // สร้างตัวเลือกสำหรับ Vehicle Dropdown (Map ชื่อให้อ่านออก)
  const vehicleOptions = useMemo(() => {
    return masterData.vehicles.map(v => {
      const brand = brands.find(b => b.id === v.brand_id)?.name || "Unknown";
      const model = models.find(m => m.id === v.model_id)?.name || "Unknown";
      return {
        value: v.vehicle_id,
        label: `${brand} - ${model} (${v.product_code})`
      };
    });
  }, [masterData.vehicles, brands, models]);

  const handleAddItem = () => {
    if (!selectedVehicleId || !chassis) return;
    
    const vInfo = vehicleOptions.find(o => o.value === selectedVehicleId);
    addItem({
      vehicle_id: Number(selectedVehicleId),
      chassis_number: chassis,
      engine_number: engine,
      display_name: vInfo?.label || ""
    });

    // Reset local form
    setChassis("");
    setEngine("");
  };

  return (
    <div className="space-y-6 p-4">
      <SetupPageHeader
        title="บันทึกรับรถเข้าสต็อก"
        subtitle="บันทึกข้อมูลรถใหม่เข้าคลังสินค้า"
        icon={FaTruckMoving}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* คอลัมน์ซ้าย: ฟอร์มกรอกข้อมูล */}
        <div className="lg:col-span-1 space-y-6">
          <FormSection title="1. เลือกคลังสินค้า" icon={FaTruckMoving}>
            <FormInput
              type="select"
              label="คลังสินค้าปลายทาง"
              value={warehouseId}
              onChange={(val) => setWarehouseId(Number(val))}
              options={[
                { label: "-- เลือกคลังสินค้า --", value: "" },
                ...masterData.warehouses.map(w => ({ label: w.warehouse_name, value: w.id }))
              ]}
              required
            />
          </FormSection>

          <FormSection title="2. เพิ่มรายการรถ" icon={FaPlus}>
            <div className="space-y-4">
              <FormInput
                type="select"
                label="เลือกแบบรถ (Master)"
                value={selectedVehicleId}
                onChange={(val) => setSelectedVehicleId(Number(val))}
                options={[
                  { label: "-- เลือกประเภทรถ --", value: "" },
                  ...vehicleOptions
                ]}
                required
              />
              <FormInput
                label="หมายเลขตัวถัง (Chassis)"
                value={chassis}
                onChange={(v) => setChassis(v as string)}
                placeholder="กรอกเลขตัวถัง..."
                required
              />
              <FormInput
                label="หมายเลขเครื่อง (Engine)"
                value={engine}
                onChange={(v) => setEngine(v as string)}
                placeholder="กรอกเลขเครื่อง (ถ้ามี)..."
              />
              <button
                onClick={handleAddItem}
                disabled={!selectedVehicleId || !chassis}
                className="w-full flex items-center justify-center gap-2 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-all disabled:opacity-50"
              >
                <FaPlus /> เพิ่มลงรายการ
              </button>
            </div>
          </FormSection>
        </div>

        {/* คอลัมน์ขวา: ตารางรายการที่เตรียมรับเข้า */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800">รายการรถที่รอการบันทึก ({items.length})</h3>
              {items.length > 0 && (
                <button
                  onClick={submitReceive}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-lg shadow-green-200 transition-all"
                >
                  <FaFloppyDisk />
                  {isSubmitting ? "กำลังบันทึก..." : "ยืนยันการรับเข้าทั้งหมด"}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold sticky top-0">
                  <tr>
                    <th className="px-6 py-4">รายละเอียดรถ</th>
                    <th className="px-6 py-4">หมายเลขตัวถัง / เครื่อง</th>
                    <th className="px-6 py-4 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                        ยังไม่มีรายการเพิ่มเข้ามา
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => (
                      <tr key={item.tempId} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{item.display_name}</p>
                          <p className="text-xs text-slate-500">ID: {item.vehicle_id}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-semibold text-slate-700">{item.chassis_number}</p>
                          <p className="text-xs text-slate-400">{item.engine_number || "-"}</p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => removeItem(item.tempId)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default VehicleReceivePage;
