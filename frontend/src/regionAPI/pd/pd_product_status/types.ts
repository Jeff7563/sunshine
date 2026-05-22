// RegionAPI: Type definitions
// File: pd\pd_product_status\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameOnlyUpsertPayload } from '../pd_shared';

export type PdProductStatusRecord = PdLookupItem;
export type PdProductStatusUpsertPayload = PdNameOnlyUpsertPayload;
