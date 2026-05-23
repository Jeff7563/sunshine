// RegionAPI: Type definitions
// File: pd\pd_product_color\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameCodeUpsertPayload } from '../pd_shared';

export type PdProductColorRecord = PdLookupItem;
export type PdProductColorUpsertPayload = PdNameCodeUpsertPayload;
