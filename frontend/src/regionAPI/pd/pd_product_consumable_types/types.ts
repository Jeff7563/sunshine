// RegionAPI: Type definitions
// File: pd\pd_product_consumable_types\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.
// Used by: หน้าประเภทของใช้สำนักงาน
//   @/features/parameters/setup-system/setup-office-supply-type/pages/OfficeSupplyTypePage.tsx

import type { PdLookupItem, PdNameCodeUpsertPayload } from '../pd_shared';

export interface PdProductConsumableTypesRecord extends PdLookupItem {
  code?: string;
}

export type PdProductConsumableTypesUpsertPayload = PdNameCodeUpsertPayload;

export interface OfficeSupplyTypeFormData {
  code: string;
  name: string;
  remark: string;
  is_active: boolean;
}

export interface OfficeSupplyTypeItem {
  id: number;
  code: string;
  name: string;
  remark?: string;
  is_active?: boolean;
}
