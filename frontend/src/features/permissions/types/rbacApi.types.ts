export type RbacApiTab = 'overview' | 'routes' | 'permissions' | 'users' | 'check';

export type RoutePolicy = {
  route_policy_id: number;
  route_path: string;
  http_method: string;
  auth_mode: string;
  permission_id: number | null;
  is_active: boolean;
};

export type RbacPermission = {
  permission_id: number;
  permission_code: string;
  permission_name?: string | null;
  is_active?: boolean;
  resource_id?: number;
  action_id?: number;
};

export type RbacRole = {
  role_id: number;
  role_code: string;
  role_name: string;
  is_active: boolean;
};

export type RbacUserSummary = {
  user_id: number;
  username: string;
  first_name?: string | null;
  last_name?: string | null;
  is_active?: boolean;
  role_codes?: string[];
};

export type CheckPermissionResult = {
  user_id: number;
  permission_code: string;
  scope_code?: string | null;
  is_allowed: boolean;
};

export type CreateRoutePolicyInput = {
  route_path: string;
  http_method: string;
  auth_mode: string;
  permission_id: number | null;
};

export type CreatePermissionInput = {
  resource_id: number;
  action_id: number;
  permission_code: string;
  permission_name?: string;
};

export type UserEffectivePermissionCode = {
  permission_code: string;
  scope_code?: string | null;
};
