import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { rbacAPI } from '@/regionAPI/rbac/api';
import type { RbacUser } from '@/regionAPI/rbac/types';
import { useGlobalPresence, usePresence, type PresenceUser } from '@/regionAPI/presence/hook';
import {
  buildEmployeeCodeLookup,
  dedupePresenceUsers,
  enrichPresenceUsers,
} from '../utils/presenceDisplay';

const DASHBOARD_PAGE_KEY = 'dashboard';

export function useDashboardOnline() {
  const { account } = useAuth();
  const myDisplayName = account
    ? [account.acc_fname, account.acc_lname].filter(Boolean).join(' ').trim() || account.acc_user || 'User'
    : 'User';
  const myCode = account?.acc_user || undefined;

  const { users: pageUsers, myId } = usePresence(
    myDisplayName,
    DASHBOARD_PAGE_KEY,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก',
    myCode,
  );

  const globalActive = useGlobalPresence();
  const [rbacUsers, setRbacUsers] = useState<RbacUser[]>([]);

  useEffect(() => {
    rbacAPI.listUsers()
      .then(setRbacUsers)
      .catch(() => setRbacUsers([]));
  }, []);

  const employeeLookup = useMemo(() => buildEmployeeCodeLookup(rbacUsers), [rbacUsers]);

  const onlineUsers = useMemo(() => {
    const merged = [...Object.values(globalActive).flat(), ...pageUsers];
    const deduped = dedupePresenceUsers(merged, {
      myId,
      myCode,
      myDisplayName,
    });

    return enrichPresenceUsers(deduped, employeeLookup).map((user) => {
      const isMe = user.id === myId
        || (!!myCode && user.employee_code === myCode)
        || user.display_name?.trim().toLowerCase() === myDisplayName.trim().toLowerCase()
        || user.name.trim().toLowerCase() === myDisplayName.trim().toLowerCase();

      if (!isMe || !myCode) return user;

      return {
        ...user,
        employee_code: myCode,
        display_name: myDisplayName,
        name: `[${myCode}] ${myDisplayName}`,
      };
    });
  }, [globalActive, pageUsers, myId, myCode, myDisplayName, employeeLookup]);

  return {
    onlineCount: onlineUsers.length,
    onlineUsers,
    myPresenceId: myId,
  };
}
