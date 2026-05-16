import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { CombinedPermissionRow, SaveSummary, UsePermissionDraftsArgs } from '../types/rbac.types';
import { PERMISSION_ACTION_COLUMNS } from '../constants/permissionActionColumns';

const ACTION_COLUMNS = PERMISSION_ACTION_COLUMNS.filter((item) => item.actionCode !== 'VIEW');

export const usePermissionDrafts = ({
  selectedUser,
  menuVisibility,
  menuActionPermissions,
  permissionCatalog,
  setUserMenuVisibility,
  setUserMenuActionPermission,
  refreshSelectedUserAccess,
}: UsePermissionDraftsArgs) => {
  const [draftVisibility, setDraftVisibility] = useState<Record<string, boolean>>({});
  const [draftActions, setDraftActions] = useState<Record<string, boolean>>({});
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [savingActions, setSavingActions] = useState(false);
  const [saveErrorByKey, setSaveErrorByKey] = useState<Record<string, string>>({});
  const [lastSaveSummary, setLastSaveSummary] = useState<SaveSummary | null>(null);
  const [, startTransition] = useTransition();

  const visibilitySource = useMemo(
    () => new Map(menuVisibility.map((row) => [`${row.menu_id}-${row.permission_id ?? 0}`, row.can_view])),
    [menuVisibility],
  );

  const actionSource = useMemo(
    () => new Map(menuActionPermissions.map((row) => [`${row.menu_id}-${row.permission_id}`, row.is_allowed])),
    [menuActionPermissions],
  );

  const permissionCodeToId = useMemo(
    () => new Map(permissionCatalog.map((row) => [row.permission_code.toUpperCase(), row.permission_id])),
    [permissionCatalog],
  );

  const actionRows = useMemo(() => {
    const rows = new Map<number, CombinedPermissionRow>();

    for (const row of menuActionPermissions) {
      const existing = rows.get(row.menu_id);
      if (!existing) {
        rows.set(row.menu_id, {
          menu_id: row.menu_id,
          menu_name: row.menu_name,
          menu_code: row.menu_code,
          byAction: new Map([[row.action_code, row]]),
        });
      } else {
        existing.byAction.set(row.action_code, row);
      }
    }

    return Array.from(rows.values()).sort((a, b) => a.menu_code.localeCompare(b.menu_code));
  }, [menuActionPermissions]);

  const actionRowByMenuId = useMemo(
    () => new Map(actionRows.map((row) => [row.menu_id, row])),
    [actionRows],
  );

  const combinedRows = useMemo(() => {
    const rows = new Map<number, CombinedPermissionRow>();

    for (const visibility of menuVisibility) {
      const actions = actionRowByMenuId.get(visibility.menu_id);
      rows.set(visibility.menu_id, {
        menu_id: visibility.menu_id,
        menu_name: visibility.menu_name,
        menu_code: visibility.menu_code,
        visibility,
        byAction: new Map(actions?.byAction ?? []),
      });
    }

    for (const actionRow of actionRows) {
      if (rows.has(actionRow.menu_id)) continue;
      rows.set(actionRow.menu_id, {
        menu_id: actionRow.menu_id,
        menu_name: actionRow.menu_name,
        menu_code: actionRow.menu_code,
        byAction: new Map(actionRow.byAction),
      });
    }

    return Array.from(rows.values()).sort((a, b) => a.menu_code.localeCompare(b.menu_code));
  }, [actionRowByMenuId, actionRows, menuVisibility]);

  useEffect(() => {
    setDraftVisibility({});
    setDraftActions({});
    setSaveErrorByKey({});
    setLastSaveSummary(null);
  }, [selectedUser?.ukh_id]);

  const visibilityDraftCount = Object.keys(draftVisibility).length;
  const actionDraftCount = Object.keys(draftActions).length;
  const combinedDraftCount = visibilityDraftCount + actionDraftCount;

  const clearCellError = (key: string) => {
    setSaveErrorByKey((prev) => {
      if (!(key in prev)) return prev;
      const { [key]: _, ...rest } = prev;
      return rest;
    });
  };

  const onToggleVisibilityDraft = useCallback((menuId: number, permissionId: number, nextAllow: boolean) => {
    const key = `${menuId}-${permissionId}`;
    const source = visibilitySource.get(key);
    startTransition(() => {
      setDraftVisibility((prev) => {
        if (source === nextAllow) {
          const { [key]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [key]: nextAllow };
      });
      clearCellError(key);
    });
  }, [visibilitySource]);

  const onToggleActionDraft = useCallback((menuId: number, permissionId: number, nextAllow: boolean) => {
    const key = `${menuId}-${permissionId}`;
    const source = actionSource.get(key);
    startTransition(() => {
      setDraftActions((prev) => {
        if (source === nextAllow) {
          const { [key]: _, ...rest } = prev;
          return rest;
        }
        return { ...prev, [key]: nextAllow };
      });
      clearCellError(key);
    });
  }, [actionSource]);

  const onSaveVisibility = async () => {
    if (!selectedUser || visibilityDraftCount === 0 || savingVisibility) return;
    setSavingVisibility(true);
    try {
      let success = 0;
      let failed = 0;
      const failedDrafts: Record<string, boolean> = {};
      const errorUpdates: Record<string, string> = {};

      const tasks = Object.entries(draftVisibility).map(async ([key, nextAllow]) => {
        if (typeof nextAllow !== 'boolean') return;
        const [menuIdText, permissionIdText] = key.split('-');
        const menuId = Number(menuIdText);
        const permissionId = Number(permissionIdText);
        if (!Number.isFinite(menuId) || !Number.isFinite(permissionId) || menuId <= 0 || permissionId <= 0) return;
        try {
          await setUserMenuVisibility(selectedUser.ukh_id, menuId, permissionId, nextAllow, {
            skipReload: true,
            skipFlash: true,
          });
          success += 1;
        } catch (e: any) {
          failed += 1;
          failedDrafts[key] = nextAllow;
          errorUpdates[key] = e?.response?.data?.message || e?.message || 'บันทึกไม่สำเร็จ';
        }
      });

      await Promise.allSettled(tasks);

      setDraftVisibility(failedDrafts);
      setSaveErrorByKey((prev) => ({ ...prev, ...errorUpdates }));
      setLastSaveSummary({ success, failed });
    } finally {
      setSavingVisibility(false);
    }
  };

  const onSaveActions = async () => {
    if (!selectedUser || actionDraftCount === 0 || savingActions) return;
    setSavingActions(true);
    try {
      let success = 0;
      let failed = 0;
      const failedDrafts: Record<string, boolean> = {};
      const errorUpdates: Record<string, string> = {};

      const tasks = Object.entries(draftActions).map(async ([key, nextAllow]) => {
        if (typeof nextAllow !== 'boolean') return;
        const [menuIdText, permissionIdText] = key.split('-');
        const menuId = Number(menuIdText);
        const permissionId = Number(permissionIdText);
        if (!Number.isFinite(menuId) || !Number.isFinite(permissionId) || menuId <= 0 || permissionId <= 0) return;

        try {
          await setUserMenuActionPermission(selectedUser.ukh_id, menuId, permissionId, nextAllow, {
            skipReload: true,
            skipFlash: true,
          });
          success += 1;
        } catch (e: any) {
          failed += 1;
          failedDrafts[key] = nextAllow;
          errorUpdates[key] = e?.response?.data?.message || e?.message || 'บันทึกไม่สำเร็จ';
        }
      });

      await Promise.allSettled(tasks);

      setDraftActions(failedDrafts);
      setSaveErrorByKey((prev) => ({ ...prev, ...errorUpdates }));
      setLastSaveSummary((prev) => ({
        success: (prev?.success ?? 0) + success,
        failed: (prev?.failed ?? 0) + failed,
      }));
    } finally {
      setSavingActions(false);
    }
  };

  const onSaveMenuAndApi = async () => {
    if (!selectedUser || combinedDraftCount === 0) return;
    await onSaveVisibility();
    await onSaveActions();
    await refreshSelectedUserAccess(selectedUser.ukh_id);
  };

  const clearDrafts = () => {
    setDraftVisibility({});
    setDraftActions({});
    setSaveErrorByKey({});
    setLastSaveSummary(null);
  };

  const applyVisibilityBulk = useCallback((nextAllow: boolean) => {
    startTransition(() => {
      setDraftVisibility((prev) => {
        const next = { ...prev };
        for (const row of combinedRows) {
          const visibility = row.visibility;
          if (!visibility?.permission_id || visibility.has_role_view) continue;
          const key = `${visibility.menu_id}-${visibility.permission_id}`;
          const source = visibilitySource.get(key) ?? visibility.can_view;
          if (source === nextAllow) {
            delete next[key];
          } else {
            next[key] = nextAllow;
          }
        }
        return next;
      });
    });
  }, [combinedRows, visibilitySource]);

  const applyActionColumnBulk = useCallback((actionCode: string, nextAllow: boolean) => {
    startTransition(() => {
      setDraftActions((prev) => {
        const next = { ...prev };
        for (const row of combinedRows) {
          const item = row.byAction.get(actionCode);
          const fallbackPermissionId = permissionCodeToId.get(actionCode);
          const permissionId = item?.permission_id ?? fallbackPermissionId;
          if (!permissionId) continue;
          const key = `${row.menu_id}-${permissionId}`;
          const source = actionSource.get(key) ?? item?.is_allowed ?? false;
          if (source === nextAllow) {
            delete next[key];
          } else {
            next[key] = nextAllow;
          }
        }
        return next;
      });
    });
  }, [actionSource, combinedRows, permissionCodeToId]);

  const selectAllPermissions = useCallback((nextAllow: boolean) => {
    startTransition(() => {
      setDraftVisibility((prev) => {
        const next = { ...prev };
        for (const row of combinedRows) {
          const visibility = row.visibility;
          if (!visibility?.permission_id || visibility.has_role_view) continue;
          const key = `${visibility.menu_id}-${visibility.permission_id}`;
          const source = visibilitySource.get(key) ?? visibility.can_view;
          if (source === nextAllow) delete next[key];
          else next[key] = nextAllow;
        }
        return next;
      });
      setDraftActions((prev) => {
        const next = { ...prev };
        for (const col of ACTION_COLUMNS) {
          for (const row of combinedRows) {
            const item = row.byAction.get(col.actionCode);
            const fallbackPermissionId = permissionCodeToId.get(col.actionCode);
            const permissionId = item?.permission_id ?? fallbackPermissionId;
            if (!permissionId) continue;
            const key = `${row.menu_id}-${permissionId}`;
            const source = actionSource.get(key) ?? item?.is_allowed ?? false;
            if (source === nextAllow) delete next[key];
            else next[key] = nextAllow;
          }
        }
        return next;
      });
    });
  }, [actionSource, combinedRows, permissionCodeToId, visibilitySource]);

  const visibilityColumnState = useMemo(() => {
    let togglable = 0;
    let checked = 0;
    for (const row of combinedRows) {
      const visibility = row.visibility;
      if (!visibility?.permission_id || visibility.has_role_view) continue;
      togglable += 1;
      const key = `${visibility.menu_id}-${visibility.permission_id}`;
      const isChecked = key in draftVisibility ? draftVisibility[key] : visibility.can_view;
      if (isChecked) checked += 1;
    }
    return {
      togglable,
      all: togglable > 0 && checked === togglable,
      some: checked > 0 && checked < togglable,
    };
  }, [combinedRows, draftVisibility]);

  const actionColumnStates = useMemo(() => {
    const states = new Map<string, { togglable: number; all: boolean; some: boolean }>();
    for (const col of ACTION_COLUMNS) {
      let togglable = 0;
      let checked = 0;
      for (const row of combinedRows) {
        const item = row.byAction.get(col.actionCode);
        const fallbackPermissionId = permissionCodeToId.get(col.actionCode);
        const permissionId = item?.permission_id ?? fallbackPermissionId;
        if (!permissionId) continue;
        togglable += 1;
        const key = `${row.menu_id}-${permissionId}`;
        const isChecked = key in draftActions ? draftActions[key] : (item?.is_allowed ?? false);
        if (isChecked) checked += 1;
      }
      states.set(col.actionCode, {
        togglable,
        all: togglable > 0 && checked === togglable,
        some: checked > 0 && checked < togglable,
      });
    }
    return states;
  }, [combinedRows, draftActions, permissionCodeToId]);

  const toggleVisibilityColumn = useCallback(() => {
    applyVisibilityBulk(!visibilityColumnState.all);
  }, [applyVisibilityBulk, visibilityColumnState.all]);

  const toggleActionColumn = useCallback((actionCode: string) => {
    const state = actionColumnStates.get(actionCode);
    applyActionColumnBulk(actionCode, !(state?.all ?? false));
  }, [actionColumnStates, applyActionColumnBulk]);

  return {
    actionColumns: ACTION_COLUMNS,
    combinedRows,
    permissionCodeToId,
    draftVisibility,
    draftActions,
    saveErrorByKey,
    lastSaveSummary,
    savingVisibility,
    savingActions,
    visibilityDraftCount,
    actionDraftCount,
    combinedDraftCount,
    onToggleVisibilityDraft,
    onToggleActionDraft,
    onSaveMenuAndApi,
    clearDrafts,
    selectAllPermissions,
    visibilityColumnState,
    actionColumnStates,
    toggleVisibilityColumn,
    toggleActionColumn,
  };
};
