import { useMemo } from 'react';
import { useStSparePartStockBalance } from '@/regionAPI/st/st_spare_part_stock_balance/hook';
import { usePdMasterSparePart } from '@/regionAPI/pd/pd_master_spare_part/hook';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/hook';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/hook';
import { usePdProductGrade } from '@/regionAPI/pd/pd_product_grade/hook';

export const useSparePartBalance = () => {
  const { data: stockRaw, loading: loadingStock, loadData: refetchStock } = useStSparePartStockBalance();
  const { data: masterParts } = usePdMasterSparePart();
  const { data: warehouses } = useStWarehouses();
  const { data: brands } = usePdProductBrand();
  const { data: grades } = usePdProductGrade();

  const sparePartBalances = useMemo(() => {
    return stockRaw.map(item => {
      // 1. หาข้อมูล Master ของอะไหล่ชิ้นนี้ก่อน
      const partInfo = masterParts.find(p => p.spare_part_id === item.spare_part_id);
      
      // 2. หาข้อมูล Parameter อื่นๆ มาประกอบ
      const brand = brands.find(b => b.id === partInfo?.brand_id);
      const grade = grades.find(g => g.id === partInfo?.grade_id);
      const warehouse = warehouses.find(w => w.id === item.warehouse_id);

      return {
        ...item,
        part_code: partInfo?.product_code || "N/A",
        brand_name: brand?.name || "-",
        grade_name: grade?.name || "-",
        warehouse_name: warehouse?.warehouse_name || "Unknown",
        display_name: `${brand?.name || ""} ${partInfo?.product_code || ""}`.trim()
      };
    });
  }, [stockRaw, masterParts, warehouses, brands, grades]);

  return {
    balances: sparePartBalances,
    loading: loadingStock,
    refetch: refetchStock
  };
};
