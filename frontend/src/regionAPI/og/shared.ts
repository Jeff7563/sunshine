// RegionAPI: Shared module
// File: og\shared.ts
// Purpose: Re-export common API response helpers (backward compat).

export {
  type ApiResponse,
  unwrapRow,
  unwrapRows,
} from '@/regionAPI/shared/apiResponse';

// backend ส่ง PK เป็นชื่อ column จริง (เช่น ctm_address_types_id) แทน `id`
// helper นี้ดึงค่า id ให้ frontend: ใช้ `id` ถ้ามี ไม่งั้นหยิบ field แรกที่ลงท้าย `_id`
export const pickId = (row: Record<string, unknown>): number => {
  if (typeof row?.id === 'number') return row.id;
  const hit = Object.entries(row ?? {}).find(
    ([k, v]) => k.endsWith('_id') && typeof v === 'number',
  );
  return (hit?.[1] as number) ?? 0;
};
