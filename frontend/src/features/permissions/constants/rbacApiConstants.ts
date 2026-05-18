export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;

export const AUTH_MODES = [
  { value: 'AUTH_REQUIRED', label: 'AUTH_REQUIRED — ต้อง login' },
  { value: 'RBAC', label: 'RBAC — ตรวจ permission' },
] as const;

export const RBAC_API_TABS = [
  { key: 'overview' as const, label: 'ภาพรวม' },
  { key: 'routes' as const, label: 'Route Policies' },
  { key: 'permissions' as const, label: 'Permissions' },
  { key: 'users' as const, label: 'ผู้ใช้ & Role' },
  { key: 'check' as const, label: 'ทดสอบสิทธิ์' },
];
