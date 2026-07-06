import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from './types';
import type { StatusFormData, StatusItem } from './uiTypes';

export const toStatusItem = (record: PdProductStatusRecord): StatusItem => ({
  id: record.id,
  status_id: record.id,
  status_name: record.name,
  is_active: true,
});

export const toApiPayload = (form: StatusFormData): PdProductStatusUpsertPayload => ({
  name: form.status_name,
  is_active: form.is_active,
});
