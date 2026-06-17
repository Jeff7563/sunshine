import { useMemo } from 'react';
import { useStAccessoryStockBalance } from '@/regionAPI/st/st_accessory_stock_balance/hook';
import { usePdMasterAccessory } from '@/regionAPI/pd/pd_master_accessory/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';

export const useAccessoryBalance = () => {
  const { data: stockRaw, loading: loadingStock, loadData: refetchStock } = useStAccessoryStockBalance();
  const { data: masterAccessories } = usePdMasterAccessory();
  const { data: warehouses } = useStWarehouses();
  const { data: brands } = usePdProductBrand();

  const accessoryBalances = useMemo(() => {
    return stockRaw.map(item => {
      // 1. หาข้อมูล Master ของของแถมชิ้นนี้
      const accessoryInfo = masterAccessories.find(a => a.accessory_id === item.accessory_id);
      
      // 2. หาข้อมูล Parameter อื่นๆ มาประกอบ
      const brand = brands.find(b => b.id === accessoryInfo?.brand_id);
      const warehouse = warehouses.find(w => w.id === item.warehouse_id);

      return {
        ...item,
        accessory_code: accessoryInfo?.product_code || "N/A",
        brand_name: brand?.name || "-",
        warehouse_name: warehouse?.warehouse_name || "Unknown",
        display_name: accessoryInfo?.product_code || "Unknown Item"
      };
    });
  }, [stockRaw, masterAccessories, warehouses, brands]);

  return {
    balances: accessoryBalances,
    loading: loadingStock,
    refetch: refetchStock
  };
};
