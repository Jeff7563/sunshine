import { useMemo } from 'react';
import { useVendorCompany } from '@/regionAPI';
import { useOgBranch } from '@/regionAPI/og/og_branch/queries';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/queries';
import { usePdProductBrand } from '@/regionAPI/pd/pd_product_brand/queries';
import { usePdProductModel } from '@/regionAPI/pd/pd_product_model/queries';
import { usePdProductColor } from '@/regionAPI/pd/pd_product_color/queries';
import { usePdProductTypeVehicle } from '@/regionAPI/pd/pd_product_type_vehicle/queries';
import { usePdVehicleSource } from '@/regionAPI/pd/pd_product_vehicle_source/queries';
import { usePdProductCondition } from '@/regionAPI/pd/pd_product_condition/queries';
import { WAREHOUSE_KEYWORD } from '../constants';

// สร้าง option { value, label } จาก master ที่มี code/name โดยกรองเฉพาะ is_active
// label = "CODE - NAME" ถ้ามี code, ไม่งั้นใช้ name เดี่ยว
const toCodeLabelOptions = <T extends { code?: string | null; name: string; is_active?: boolean }>(
  items: T[],
) =>
  items
    .filter((it) => it.is_active)
    .map((it) => ({
      value: it.code || '',
      label: it.code ? `${it.code} - ${it.name}` : it.name,
    }));

/**
 * รวบ master-data ทั้งหมดที่หน้ารับรถต้องใช้ไว้ที่เดียว
 * (สาขา / คลัง / ยี่ห้อ / รุ่น / สี / ประเภทรถ / ที่มารถ / เจ้าหนี้)
 * พร้อม derive options ที่ใช้ซ้ำในฟอร์ม เพื่อให้ container ผอมลง
 */
export const useReceiveMasterData = () => {
  const { data: branches = [] } = useOgBranch();
  const { data: warehousesRaw = [] } = useStWarehouses();
  const { data: brands = [] } = usePdProductBrand();
  const { data: models = [] } = usePdProductModel();
  const { data: colors = [] } = usePdProductColor();
  const { data: productTypes = [] } = usePdProductTypeVehicle();
  const { data: vehicleSources = [] } = usePdVehicleSource();
  const { data: conditions = [] } = usePdProductCondition();
  const { data: vendors } = useVendorCompany();

  // st_warehouses ใช้ st_warehouses_id เป็น PK แต่ฟอร์มอ้าง id → ผูก id ให้ตรงกัน
  const warehouses = useMemo(
    () => warehousesRaw.map((w) => ({ ...w, id: w.st_warehouses_id })),
    [warehousesRaw],
  );

  const productTypeOptions = useMemo(() => toCodeLabelOptions(productTypes), [productTypes]);
  const vehicleSourceOptions = useMemo(() => toCodeLabelOptions(vehicleSources), [vehicleSources]);

  // สภาพรถ (รถใหม่/มือสอง) ดึงจาก DB — pd_product_conditions
  // isNew: ตั้ง source_from เป็นกลุ่มรถใหม่อัตโนมัติ (match จากชื่อ condition ที่มาจาก DB)
  const conditionOptions = useMemo(
    () =>
      conditions
        .filter((c) => c.is_active)
        .map((c) => ({
          value: c.name,
          label: c.name,
          isNew: c.name.includes(WAREHOUSE_KEYWORD.NEW),
        })),
    [conditions],
  );

  return {
    branches,
    warehouses,
    brands,
    models,
    colors,
    productTypes,
    vehicleSources,
    vendors,
    productTypeOptions,
    vehicleSourceOptions,
    conditionOptions,
  };
};
