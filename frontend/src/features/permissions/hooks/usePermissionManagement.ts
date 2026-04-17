import { useEffect, useMemo, useState } from 'react';
import { permissionColumns, emptyPermissionFlags } from '../constants';
import { permissionsApi } from '../services/permissionsApi';
import type { AccountPermission, MenuTreeItem, PermissionAccount, PermissionFlags, PermissionMenu } from '../types';

export const usePermissionManagement = () => {
  const [menus, setMenus] = useState<PermissionMenu[]>([]);
  const [accounts, setAccounts] = useState<PermissionAccount[]>([]);
  const [selectedAccUser, setSelectedAccUser] = useState('');
  const [permissions, setPermissions] = useState<Record<number, PermissionFlags>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [canManagePermissions, setCanManagePermissions] = useState(true);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);

      try {
        const allowed = await permissionsApi.canManagePermissions();
        setCanManagePermissions(allowed);

        if (!allowed) {
          setMenus([]);
          setAccounts([]);
          setSelectedAccUser('');
          setPermissions({});
          setError('คุณไม่มีสิทธิ์จัดการหน้าสิทธิ์การใช้งาน');
          return;
        }

        const [allMenus, accounts] = await Promise.all([
          permissionsApi.getMenus(),
          permissionsApi.getAccounts(),
        ]);

        setMenus(allMenus);
        setAccounts(accounts);

        const firstAccount = accounts[0];
        if (firstAccount) {
          setSelectedAccUser((current) => current || firstAccount.acc_user);
        }
      } catch (requestError: any) {
        setError(requestError.message || 'โหลดข้อมูลสิทธิ์ไม่สำเร็จ');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  useEffect(() => {
    if (!canManagePermissions || !selectedAccUser) {
      setPermissions({});
      return;
    }

    const loadAccountPermissions = async () => {
      setError(null);
      setNotice(null);

      try {
        const accountPermissions = await permissionsApi.getAccountPermissions(selectedAccUser);
        const safePermissions = Array.isArray(accountPermissions) ? accountPermissions : [];
        const nextPermissions = safePermissions.reduce<Record<number, PermissionFlags>>((acc, item: AccountPermission) => {
          acc[item.menu_id] = {
            can_view: item.can_view,
            can_create: item.can_create,
            can_update: item.can_update,
            can_delete: item.can_delete,
            can_export: item.can_export,
            can_print: item.can_print,
            can_approve: item.can_approve,
          };
          return acc;
        }, {});

        setPermissions(nextPermissions);
      } catch (requestError: any) {
        setError(requestError.message || 'โหลดสิทธิ์ของผู้ใช้ไม่สำเร็จ');
      }
    };

    loadAccountPermissions();
  }, [canManagePermissions, selectedAccUser, reloadVersion]);

  const filteredAccounts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return accounts;
    }

    return accounts.filter((account) => {
      const fullName = `${account.acc_fname} ${account.acc_lname}`.toLowerCase();
      return fullName.includes(keyword) || account.acc_user.toLowerCase().includes(keyword);
    });
  }, [search, accounts]);

  const menuTree = useMemo<MenuTreeItem[]>(() => {
    const parents = menus
      .filter((menu) => menu.parent_id === null)
      .sort((left, right) => left.order_num - right.order_num);

    return parents.map((parent) => ({
      ...parent,
      children: menus
        .filter((menu) => menu.parent_id === parent.id)
        .sort((left, right) => left.order_num - right.order_num),
    }));
  }, [menus]);

  const selectedAccount = accounts.find((account) => account.acc_user === selectedAccUser) ?? null;

  const updatePermission = (menuId: number, key: keyof PermissionFlags, checked: boolean) => {
    setPermissions((current) => ({
      ...current,
      [menuId]: {
        ...(current[menuId] || emptyPermissionFlags()),
        [key]: checked,
      },
    }));
    setNotice(null);
  };

  const toggleAllForMenu = (menuId: number, checked: boolean) => {
    setPermissions((current) => ({
      ...current,
      [menuId]: permissionColumns.reduce<PermissionFlags>((acc, item) => {
        acc[item.key] = checked;
        return acc;
      }, emptyPermissionFlags()),
    }));
    setNotice(null);
  };

  const handleSave = async () => {
    if (!selectedAccUser) {
      return;
    }

    if (!canManagePermissions) {
      setError('คุณไม่มีสิทธิ์จัดการหน้าสิทธิ์การใช้งาน');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await permissionsApi.saveAccountPermissions({
        acc_user: selectedAccUser,
        permissions: menus.map((menu) => ({
          menu_id: menu.id,
          ...(permissions[menu.id] || emptyPermissionFlags()),
        })),
      });
      setNotice('บันทึกสิทธิ์เรียบร้อยแล้ว');
    } catch (requestError: any) {
      setError(requestError.message || 'บันทึกสิทธิ์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  const reloadPermissions = () => {
    setReloadVersion((current) => current + 1);
  };

  return {
    menus,
    accounts,
    selectedAccUser,
    permissions,
    loading,
    saving,
    search,
    error,
    notice,
    canManagePermissions,
    filteredAccounts,
    menuTree,
    selectedAccount,
    setSelectedAccUser,
    setSearch,
    updatePermission,
    toggleAllForMenu,
    handleSave,
    reloadPermissions,
  };
};

export default usePermissionManagement;