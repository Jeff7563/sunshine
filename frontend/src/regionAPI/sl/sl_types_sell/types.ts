import type { SlLookupItem, SlUpsertPayload } from '../sl_shared';

export interface SlTypesSellRecord extends SlLookupItem {
  remark?: string;
  is_active: boolean;
}

export interface SlTypesSellUpsertPayload extends SlUpsertPayload {
  remark?: string;
  is_active?: boolean;
}
