import { useCallback, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { collectModulesWithPath } from '@/features/auth/utils/modulePath';
import type { UserModule } from '@/regionAPI/auth/types';
import {
  DASHBOARD_MODULES,
  type DashboardModuleGroup,
} from '../config/dashboardModules';

export type AccessibleMenuEntry = {
  id: string;
  name: string;
  path: string;
  icon?: string;
  parentName?: string;
  rootName: string;
  rootIcon?: string;
  rootOrder: number;
  menuOrder: number;
};

export type TopLevelModule = {
  id: number;
  name: string;
  path: string;
  icon?: string;
  childCount: number;
};

export type DashboardPermissions = {
  stock: boolean;
  stockTransfer: boolean;
  stockReceive: boolean;
  stockRepair: boolean;
  inquiry: boolean;
  rbac: boolean;
  activity: boolean;
  ceo: boolean;
};

type RootContext = {
  rootName: string;
  rootIcon?: string;
  rootOrder: number;
};

function walkAccessibleEntries(
  items: UserModule[],
  root: RootContext | null,
  parentName: string | undefined,
  seen: Set<string>,
  entries: AccessibleMenuEntry[],
) {
  for (const item of items) {
    const path = item.path;
    const canView = Boolean(item.permissions?.view);
    const children = item.children ?? [];
    const hasChildren = children.length > 0;

    const itemRoot: RootContext = root ?? {
      rootName: item.name,
      rootIcon: item.icon,
      rootOrder: item.order_num ?? 0,
    };

    if (canView && path && path !== '#' && path !== '/') {
      if (!hasChildren && !seen.has(path)) {
        seen.add(path);
        entries.push({
          id: `${item.id}-${path}`,
          name: item.name,
          path,
          icon: item.icon,
          parentName,
          rootName: itemRoot.rootName,
          rootIcon: itemRoot.rootIcon,
          rootOrder: itemRoot.rootOrder,
          menuOrder: item.order_num ?? 0,
        });
      }
    }

    if (hasChildren) {
      walkAccessibleEntries(children, itemRoot, item.name, seen, entries);
    }
  }
}

export function useDashboardAccess() {
  const { modules, hasPermission, isAdmin } = useAuth();

  const canView = useCallback(
    (path: string) => isAdmin() || hasPermission(path),
    [hasPermission, isAdmin],
  );

  const accessibleMenuEntries = useMemo(() => {
    const entries: AccessibleMenuEntry[] = [];
    const seen = new Set<string>();
    walkAccessibleEntries(modules, null, undefined, seen, entries);
    return entries;
  }, [modules]);

  const topLevelModules = useMemo((): TopLevelModule[] => {
    return modules
      .filter((m) => m.permissions?.view && m.path && m.path !== '#' && m.path !== '/')
      .map((m) => ({
        id: m.id,
        name: m.name,
        path: m.path,
        icon: m.icon,
        childCount: collectModulesWithPath(m.children ?? []).filter((c) => c.permissions?.view).length,
      }));
  }, [modules]);

  const moduleGroups = useMemo((): DashboardModuleGroup[] => {
    return DASHBOARD_MODULES.map((group) => {
      const items = group.items.filter((item) => item.path && canView(item.path));
      const primaryOk = canView(group.primaryPath);

      if (!primaryOk && items.length === 0) {
        return null;
      }

      const primaryPath = primaryOk ? group.primaryPath : (items[0]?.path ?? group.primaryPath);
      return { ...group, primaryPath, items };
    }).filter((g): g is DashboardModuleGroup => g !== null);
  }, [canView]);

  const permissions = useMemo((): DashboardPermissions => ({
    stock: canView('/stock') || canView('/stock/dashboard'),
    stockTransfer: canView('/stock/transfer') || canView('/stock/transfer/approval'),
    stockReceive: canView('/stock/receive'),
    stockRepair: canView('/stock/repair'),
    inquiry: canView('/inquiry-dashboard'),
    rbac: canView('/rbac'),
    activity: canView('/system-status/audit-logs'),
    ceo: canView('/ceo'),
  }), [canView]);

  return {
    canView,
    accessibleMenuEntries,
    topLevelModules,
    moduleGroups,
    permissions,
    accessibleMenuCount: accessibleMenuEntries.length,
  };
}
