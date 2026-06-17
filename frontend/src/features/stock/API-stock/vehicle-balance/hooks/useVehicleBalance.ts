import { useMemo } from 'react';
import { useStVehicleStockBalance } from '@/regionAPI/st/st_vehicle_stock_balance/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/hook';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/hook';

export const useVehicleBalance = () => {
  // 1. ดึง Master Data (Master is Truth)
  const { data: brands, loading: loadingBrands } = usePdProductBrand();
  const { data: models, loading: loadingModels } = usePdProductModel();
  const { data: colors, loading: loadingColors } = usePdProductColor();
  const { data: warehouses, loading: loadingWarehouses } = useStWarehouses();

  // 2. ดึงข้อมูล Stock จริง
  const { data: stockRaw, loading: loadingStock, error, loadData: refetchStock } = useStVehicleStockBalance();

  // 3. Clean Mapping: รวมข้อมูล Stock กับ Master Data เข้าด้วยกัน
  const vehicleBalances = useMemo(() => {
    if (!stockRaw.length) return [];

    return stockRaw.map((item) => {
      // ค้นหาข้อมูลจาก Master Data ตาม ID
      const brand = brands.find((b) => b.id === item.brand_id);
      const model = models.find((m) => m.id === item.model_id);
      const color = colors.find((c) => c.id === item.color_id);
      const warehouse = warehouses.find((w) => w.id === item.warehouse_id);

      return {
        ...item,
        // เพิ่มฟิลด์ชื่อเข้าไปเพื่อให้ UI แสดงผลได้ทันที
        brand_name: brand?.name || `Unknown (${item.brand_id})`,
        model_name: model?.name || `Unknown (${item.model_id})`,
        color_name: color?.name || "-",
        warehouse_name: warehouse?.warehouse_name || `Unknown (${item.warehouse_id})`,
        // สามารถคำนวณหรือจัด Format เพิ่มเติมที่นี่ได้
        display_status: item.status === 'AVAILABLE' ? 'พร้อมขาย' : item.status
      };
    });
  }, [stockRaw, brands, models, colors, warehouses]);

  const isLoading = loadingBrands || loadingModels || loadingColors || loadingWarehouses || loadingStock;

  return {
    balances: vehicleBalances,
    loading: isLoading,
    error,
    refetch: refetchStock,
    // ส่งข้อมูล Master ไปให้ UI ทำ Filter ได้ด้วย
    master: {
      brands,
      warehouses,
    }
  };
};
