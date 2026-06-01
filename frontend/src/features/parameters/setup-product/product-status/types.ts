// Import centralized API types from regionAPI
import type { PdProductStatusRecord, PdProductStatusUpsertPayload } from "@/regionAPI/pd";

// Re-export centralized types for convenience
export type { PdProductStatusRecord, PdProductStatusUpsertPayload };

// UI-specific types for the StatusSetup component
// These map between the API's simple structure (id, name) and the UI's display fields (status_id, status_name)

export interface StatusItem {
  id: number;
  status_id: number;
  status_name: string;
  isActive?: boolean;
  is_active?: boolean;
}

export interface StatusFormData {
  status_name: string;
  is_active: boolean;
}

// Mapping helpers: API Record <-> UI Item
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
