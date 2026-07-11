// RegionAPI: RBAC field normalization
// File: rbac/normalize.ts
// Purpose: Bridge the backend's verbose column names (ac_*_id / og_*_id) with
// the short field names (role_id / user_id / ...) that the RBAC UI components use.
// The backend structs do not deny unknown fields, so requests may carry both keys.

type AnyRow = Record<string, unknown>;

// Response: add short aliases alongside the backend's verbose keys.
const RESPONSE_MAP: Array<[short: string, verbose: string]> = [
  ['role_id', 'ac_roles_id'],
  ['module_id', 'ac_modules_id'],
  ['resource_id', 'ac_resources_id'],
  ['permission_id', 'ac_permissions_id'],
  ['user_id', 'ac_users_id'],
  ['template_id', 'ac_permission_templates_id'],
  ['dep_id', 'og_department_id'],
  ['branch_id', 'og_branch_id'],
];

// Request: add verbose keys expected by the backend from whatever the UI provides.
const REQUEST_MAP: Array<[verbose: string, short: string]> = RESPONSE_MAP.map(
  ([short, verbose]) => [verbose, short]
);

function isObject(v: unknown): v is AnyRow {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Deep-add short aliases to a backend response (row, array, or nested). */
export function normalizeOut<T>(input: T): T {
  if (Array.isArray(input)) return input.map((x) => normalizeOut(x)) as unknown as T;
  if (!isObject(input)) return input;
  const out: AnyRow = {};
  for (const [k, v] of Object.entries(input)) out[k] = normalizeOut(v);
  for (const [short, verbose] of RESPONSE_MAP) {
    if (out[short] === undefined && out[verbose] !== undefined) out[short] = out[verbose];
  }
  return out as unknown as T;
}

/** Deep-add verbose keys to a request body so the backend can deserialize it. */
export function normalizeIn<T>(input: T): T {
  if (Array.isArray(input)) return input.map((x) => normalizeIn(x)) as unknown as T;
  if (!isObject(input)) return input;
  const out: AnyRow = {};
  for (const [k, v] of Object.entries(input)) out[k] = normalizeIn(v);
  for (const [verbose, short] of REQUEST_MAP) {
    if (out[verbose] === undefined && out[short] !== undefined) out[verbose] = out[short];
  }
  return out as unknown as T;
}

/** Resolve a user id from either naming, for use in URLs. */
export function pickUserId(payload: AnyRow): number | string | undefined {
  return (payload?.user_id ?? payload?.ac_users_id) as number | string | undefined;
}
