import { useMemo } from 'react';
import { useStVehicleStockMovement } from '@/regionAPI/st/st_vehicle_stock_movement/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdMasterVehicle } from '@/regionAPI/pd/pd_master_vehicle/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';

export const useVehicleMovement = () => {
  const { data: movementsRaw, loading: loadingMovements, loadData: refetch } = useStVehicleStockMovement();
  const { data: warehouses } = useStWarehouses();
  const { data: masterVehicles } = usePdMasterVehicle();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();

  const movements = useMemo(() => {
    return movementsRaw.map(move => {
      // 1. หาข้อมูลคลังต้นทาง/ปลายทาง
      const sourceWH = warehouses.find(w => w.id === move.source_warehouse_id);
      const destWH = warehouses.find(w => w.id === move.destination_warehouse_id);

      // 2. หาข้อมูลรถ
      const vehicleInfo = masterVehicles.find(v => v.vehicle_id === move.vehicle_id);
      const brand = brands.find(b => b.id === vehicleInfo?.brand_id);
      const model = models.find(m => m.id === vehicleInfo?.model_id);

      return {
        ...move,
        source_name: sourceWH?.warehouse_name || "-",
        destination_name: destWH?.warehouse_name || "-",
        brand_name: brand?.name || "-",
        model_name: model?.name || "-",
        display_name: `${brand?.name || ""} ${model?.name || ""}`.trim(),
        // Format วันที่เบื้องต้น (ถ้า Backend ส่งมาเป็น ISO)
        formatted_date: move.created_at ? new Date(move.created_at).toLocaleString('th-TH') : "-"
      };
    });
  }, [movementsRaw, warehouses, masterVehicles, brands, models]);

  return {
    movements,
    loading: loadingMovements,
    refetch
  };
};
