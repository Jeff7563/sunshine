import type { RepairLineFormData } from '@/regionAPI/st/st_stock_repair/types';
import type { RepairLineVehicleFields } from './RepairPartsTable';

type ImportLine = RepairLineFormData & RepairLineVehicleFields;

/** จัดกลุ่มแถวอะไหล่โหมด import ตามเลขตัวถัง เพื่อบันทึกเป็นเอกสารซ่อมแยกคันละใบ */
export function groupImportLinesByChassis(activeLines: ImportLine[]): Map<string, ImportLine[]> {
  const grouped = new Map<string, ImportLine[]>();
  for (const line of activeLines) {
    const chassis = line.chassis_no!.trim();
    const bucket = grouped.get(chassis) || [];
    bucket.push(line);
    grouped.set(chassis, bucket);
  }
  return grouped;
}

/** ตัด field เฉพาะ UI + field รถ (ที่ถูกยกไปไว้ที่ header ของเอกสารแล้ว) ออกจากแถวอะไหล่โหมด import */
export function stripImportLineFields(line: ImportLine & Record<string, unknown>) {
  const {
    _isSelected,
    tempId,
    originalIndex,
    id,
    chassis_no: _c,
    engine_no: _e,
    brand: _b,
    model_desc: _m,
    sub_model: _s,
    color: _col,
    engine_size: _cc,
    ...rest
  } = line;
  return rest;
}

/** ตัด field เฉพาะ UI ออกจากแถวอะไหล่โหมดปกติ (single job) — ไม่ตัด field รถเพราะฟอร์มเดียวกันใช้ chassis เดียวอยู่แล้ว */
export function stripSingleLineFields(line: RepairLineFormData & Record<string, unknown>) {
  const { _isSelected, tempId, originalIndex, id, ...rest } = line;
  return rest;
}
