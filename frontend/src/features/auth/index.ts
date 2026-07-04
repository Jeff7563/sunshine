// Auth Feature Index
export { useAuth, AuthProvider } from '@/regionAPI/auth/useAuth';
export { AuthenticatedLayout } from '@/routes/guards/AuthenticatedLayout';
export { default as ProtectedRoute } from '@/routes/guards/ProtectedRoute';
export { default as ProtectedModuleRoute } from '@/routes/guards/ProtectedModuleRoute';
export type { Account, LoginCredentials, UserModule, AccessibleSession, AuthSession } from '@/regionAPI/auth/types';
