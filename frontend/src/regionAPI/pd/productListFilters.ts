// RegionAPI: List filter helpers (pure)
// File: pd\productListFilters.ts
// Purpose: Logic กรองตาราง "รายการข้อมูลที่บันทึกแล้ว" ของหน้าประกอบสินค้า
//   - นิยาม state ตัวกรอง (ประเภท/แบรนด์/รุ่น/สี/ช่วงราคา/สถานะ)
//   - กรองรายการฝั่ง client (AND ระหว่างหมวด, OR ภายในหมวด)
//   - สร้าง option lists + cascade (ประเภท→แบรนด์→รุ่น→รุ่นย่อย/สี)
//   - prune ค่าลูกที่หลุด cascade เมื่อผู้ใช้เปลี่ยนตัวกรองแม่
// ไม่มี React/API — ใช้ได้จาก controller หรือ unit test โดยตรง

import type { PdProductBrandRecord } from '@/regionAPI/pd/pd_product_brand/types';
import type { PdProductColorRecord } from '@/regionAPI/pd/pd_product_color/types';
import type { PdProductModelRecord } from '@/regionAPI/pd/pd_product_model/types';
import type { PdProductSubmodelRecord } from '@/regionAPI/pd/pd_product_submodel/types';
import type { PdProductTypeRecord } from '@/regionAPI/pd/pd_product_type/types';
import {
  getApprovalStatusLabel,
  type ProductApprovalStatus,
  type ProductSetupItem,
} from '@/regionAPI/pd/productSetupWizardTypes';

/** ตัวเลือก checkbox ใน drawer ตัวกรอง */
export type ProductListFilterOption = { value: number; label: string };

/** ค่าตัวกรองทั้งหมดของตารางรายการสินค้าที่ประกอบแล้ว */
export interface ProductListFilters {
  typeIds: number[];
  brandIds: number[];
  modelIds: number[];
  submodelIds: number[];
  colorIds: number[];
  costMin: string;
  costMax: string;
  sellMin: string;
  sellMax: string;
  statuses: ProductApprovalStatus[];
}

export const PRODUCT_LIST_FILTERS_INITIAL: ProductListFilters = {
  typeIds: [],
  brandIds: [],
  modelIds: [],
  submodelIds: [],
  colorIds: [],
  costMin: '',
  costMax: '',
  sellMin: '',
  sellMax: '',
  statuses: [],
};

/** ตัวเลือกสถานะอนุมัติใน drawer (draft / pending / approved) */
export const LIST_FILTER_STATUS_OPTIONS: { value: ProductApprovalStatus; label: string }[] = [
  { value: 'draft', label: getApprovalStatusLabel('draft') },
  { value: 'pending', label: getApprovalStatusLabel('pending') },
  { value: 'approved', label: getApprovalStatusLabel('approved') },
];

const isActive = (row: { is_active?: boolean }) => row.is_active !== false;

const parseOptionalNumber = (raw: string): number | null => {
  if (raw.trim() === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
};

const inPriceRange = (raw: string, min: number | null, max: number | null): boolean => {
  if (min === null && max === null) return true;
  if (raw.trim() === '') return false;
  const n = Number(raw);
  if (!Number.isFinite(n)) return false;
  if (min !== null && n < min) return false;
  if (max !== null && n > max) return false;
  return true;
};

const hasId = (ids: number[], id: number) => ids.length === 0 || ids.includes(id);

/** นับจำนวนหมวดตัวกรองที่ถูกใช้ (สำหรับ badge บนปุ่ม) */
export function countActiveListFilters(filters: ProductListFilters): number {
  let count = 0;
  if (filters.typeIds.length > 0) count += 1;
  if (filters.brandIds.length > 0) count += 1;
  if (filters.modelIds.length > 0) count += 1;
  if (filters.submodelIds.length > 0) count += 1;
  if (filters.colorIds.length > 0) count += 1;
  if (filters.costMin.trim() !== '' || filters.costMax.trim() !== '') count += 1;
  if (filters.sellMin.trim() !== '' || filters.sellMax.trim() !== '') count += 1;
  if (filters.statuses.length > 0) count += 1;
  return count;
}

/** กรองแถวสินค้าตามเงื่อนไข listFilters */
export function applyProductListFilters(
  items: ProductSetupItem[],
  filters: ProductListFilters,
): ProductSetupItem[] {
  const costMin = parseOptionalNumber(filters.costMin);
  const costMax = parseOptionalNumber(filters.costMax);
  const sellMin = parseOptionalNumber(filters.sellMin);
  const sellMax = parseOptionalNumber(filters.sellMax);

  return items.filter(
    (item) =>
      hasId(filters.typeIds, item.type_id) &&
      hasId(filters.brandIds, item.brand_id) &&
      hasId(filters.modelIds, item.model_id) &&
      hasId(filters.submodelIds, item.submodel_id) &&
      (filters.colorIds.length === 0 ||
        item.color_ids.some((id) => filters.colorIds.includes(id))) &&
      inPriceRange(item.cost_price, costMin, costMax) &&
      inPriceRange(item.selling_price, sellMin, sellMax) &&
      (filters.statuses.length === 0 || filters.statuses.includes(item.approval_status)),
  );
}

/** ชุด master ที่ใช้สร้าง option / prune cascade */
export interface ListFilterMasterData {
  productTypes: PdProductTypeRecord[];
  brands: PdProductBrandRecord[];
  models: PdProductModelRecord[];
  submodels: PdProductSubmodelRecord[];
  colors: PdProductColorRecord[];
}

/** ตัดค่าลูกที่หลุด cascade เมื่อผู้ใช้เปลี่ยนประเภท/แบรนด์/รุ่นหลัก */
export function pruneListFilters(
  next: ProductListFilters,
  masters: ListFilterMasterData,
): ProductListFilters {
  const allowedBrandIds = new Set(
    masters.brands
      .filter(isActive)
      .filter(
        (b) =>
          next.typeIds.length === 0 ||
          !b.product_type_id ||
          next.typeIds.includes(b.product_type_id),
      )
      .map((b) => b.id),
  );
  const brandIds =
    next.typeIds.length > 0
      ? next.brandIds.filter((id) => allowedBrandIds.has(id))
      : next.brandIds;

  const brandScope =
    brandIds.length > 0
      ? new Set(brandIds)
      : next.typeIds.length > 0
        ? allowedBrandIds
        : null;

  const allowedModelIds = new Set(
    masters.models
      .filter(isActive)
      .filter((m) => {
        if (!brandScope) return true;
        return m.brand_id != null && brandScope.has(m.brand_id);
      })
      .map((m) => m.id),
  );
  const modelIds =
    brandScope != null
      ? next.modelIds.filter((id) => allowedModelIds.has(id))
      : next.modelIds;

  const modelScope =
    modelIds.length > 0
      ? new Set(modelIds)
      : brandScope != null
        ? allowedModelIds
        : null;

  const allowedSubmodelIds = new Set(
    masters.submodels
      .filter(isActive)
      .filter((s) => (modelScope ? modelScope.has(s.model_id) : true))
      .map((s) => s.id),
  );
  const submodelIds =
    modelScope != null
      ? next.submodelIds.filter((id) => allowedSubmodelIds.has(id))
      : next.submodelIds;

  const colorBrandScope =
    brandIds.length > 0
      ? new Set(brandIds)
      : next.typeIds.length > 0
        ? allowedBrandIds
        : null;
  const allowedColorIds = new Set(
    masters.colors
      .filter(isActive)
      .filter((c) => !colorBrandScope || !c.brand_id || colorBrandScope.has(c.brand_id))
      .map((c) => c.id),
  );
  const colorIds =
    colorBrandScope != null
      ? next.colorIds.filter((id) => allowedColorIds.has(id))
      : next.colorIds;

  return { ...next, brandIds, modelIds, submodelIds, colorIds };
}

/** สร้างรายการตัวเลือกใน drawer ตาม cascade จากค่าตัวกรองปัจจุบัน */
export function buildListFilterOptions(
  filters: ProductListFilters,
  masters: ListFilterMasterData,
): {
  typeOptions: ProductListFilterOption[];
  brandOptions: ProductListFilterOption[];
  modelOptions: ProductListFilterOption[];
  submodelOptions: ProductListFilterOption[];
  colorOptions: ProductListFilterOption[];
} {
  const typeOptions = masters.productTypes
    .filter(isActive)
    .map((t) => ({ value: t.pd_product_type_id, label: t.pd_product_type_name }));

  const brandOptions = masters.brands
    .filter(isActive)
    .filter(
      (b) =>
        filters.typeIds.length === 0 ||
        !b.product_type_id ||
        filters.typeIds.includes(b.product_type_id),
    )
    .map((b) => ({ value: b.id, label: b.name }));

  const brandScope =
    filters.brandIds.length > 0
      ? new Set(filters.brandIds)
      : filters.typeIds.length > 0
        ? new Set(brandOptions.map((b) => b.value))
        : null;

  const modelOptions = masters.models
    .filter(isActive)
    .filter((m) => {
      if (!brandScope) return true;
      return m.brand_id != null && brandScope.has(m.brand_id);
    })
    .map((m) => ({ value: m.id, label: m.name }));

  const modelScope =
    filters.modelIds.length > 0
      ? new Set(filters.modelIds)
      : brandScope
        ? new Set(modelOptions.map((m) => m.value))
        : null;

  const submodelOptions = masters.submodels
    .filter(isActive)
    .filter((s) => (modelScope ? modelScope.has(s.model_id) : true))
    .map((s) => ({ value: s.id, label: s.name }));

  const colorOptions = masters.colors
    .filter(isActive)
    .filter((c) => {
      if (!brandScope) return true;
      return !c.brand_id || brandScope.has(c.brand_id);
    })
    .map((c) => ({ value: c.id, label: c.name }));

  return { typeOptions, brandOptions, modelOptions, submodelOptions, colorOptions };
}
