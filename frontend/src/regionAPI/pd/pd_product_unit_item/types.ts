// RegionAPI: Type definitions
// File: pd\pd_product_unit_item\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameCodeUpsertPayload } from '../pd_shared';

export type PdProductUnitItemRecord = PdLookupItem;
export type PdProductUnitItemUpsertPayload = PdNameCodeUpsertPayload;
