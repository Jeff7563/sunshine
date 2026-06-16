// RegionAPI: Type definitions
// File: pd\pd_product_grade\types.ts
// Purpose: Define request/response contracts and frontend data models for this module.

import type { PdLookupItem, PdNameOnlyUpsertPayload } from '../pd_shared';

export interface PdProductGradeRecord extends PdLookupItem {}

export interface PdProductGradeUpsertPayload extends PdNameOnlyUpsertPayload {}
