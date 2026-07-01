import { useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { hasAdminRole } from '@/regionAPI/auth/roleCodes';
import { getSafeStorageItem } from '@/utils/theme';
import { useDashboardAccess } from './useDashboardAccess';
import { useDashboardOnline } from './useDashboardOnline';

export type HeroStatTile = {
  key: string;
  value: number | null;
  label: string;
  accent?: boolean;
  online?: boolean;
};

export function useDashboardData() {
  const { account, roleCodes, isAdmin } = useAuth();
  const {
    accessibleMenuCount,
    moduleGroups,
    topLevelModules,
    accessibleMenuEntries,
  } = useDashboardAccess();

  const { onlineCount, onlineUsers, myPresenceId } = useDashboardOnline();

  const isHqView =
    isAdmin() ||
    hasAdminRole(roleCodes) ||
    ['admin', 'hq'].includes(String(account?.role ?? '').toLowerCase());

  const companyLabel = getSafeStorageItem('browserTitle') || 'บริษัทของคุณ';
  const branchLabel = account?.branch_name || (isHqView ? 'ทุกสาขา' : 'สาขาของคุณ');
  const displayName = account?.display_name
    || [account?.acc_fname, account?.acc_lname].filter(Boolean).join(' ')
    || account?.acc_user
    || 'ผู้ใช้งาน';

  const heroStatTiles = useMemo((): HeroStatTile[] => [
    {
      key: 'menus',
      value: accessibleMenuCount,
      label: 'เมนูที่เข้าถึงได้',
      accent: true,
    },
    {
      key: 'online',
      value: onlineCount,
      label: 'คนออนไลน์',
      online: true,
    },
  ], [accessibleMenuCount, onlineCount]);

  return {
    loading: false,
    companyLabel,
    branchLabel,
    displayName,
    department: account?.department,
    isHqView,
    heroStatTiles,
    onlineUsers,
    myPresenceId,
    myUserCode: account?.acc_user || '',
    moduleGroups,
    topLevelModules,
    accessibleMenuEntries,
    accessibleMenuCount,
  };
}
