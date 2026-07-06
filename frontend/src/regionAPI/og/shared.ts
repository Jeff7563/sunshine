// RegionAPI: Shared module
// File: og\shared.ts
// Purpose: Re-export common API response helpers (backward compat).

export {
  type ApiResponse,
  unwrapRow,
  unwrapRows,
} from '@/regionAPI/shared/apiResponse';
