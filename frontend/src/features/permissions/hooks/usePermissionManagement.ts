import { useEffect, useMemo, useState } from 'react';
import { permissionColumns, emptyPermissionFlags } from '../constants';
import { permissionsApi } from '../services/permissionsApi';
import type { MenuTreeItem, PermissionFlags, PermissionMenu, PermissionUser } from '../types';

export const usePermissionManagement = () => {
  const [menus, setMenus] = useState<PermissionMenu[]>([]);
  const [users, setUsers] = useState<PermissionUser[]>([]);
  const [selectedUsername, setSelectedUsername] = useState('');
  const [permissions, setPermissions] = useState<Record<number, PermissionFlags>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [allMenus, accounts] = await Promise.all([
          permissionsApi.getMenus(),
          permissionsApi.getAccounts(),
        ]);

        setMenus(allMenus);
        setUsers(accounts);

        const firstAccount = accounts[0];
        if (firstAccount) {
          setSelectedUsername((current) => current || firstAccount.acc_user);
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
    if (!selectedUsername) {
      setPermissions({});
      return;
    }

    const loadUserPermissions = async () => {
      setError(null);
      setNotice(null);

      try {
        const userPermissions = await permissionsApi.getUserPermissions(selectedUsername);
        const nextPermissions = userPermissions.reduce<Record<number, PermissionFlags>>((acc, item) => {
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

    loadUserPermissions();
  }, [selectedUsername, reloadVersion]);

  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return users;
    }

    return users.filter((user) => {
      const fullName = `${user.acc_fname} ${user.acc_lname}`.toLowerCase();
      return fullName.includes(keyword) || user.acc_user.toLowerCase().includes(keyword);
    });
  }, [search, users]);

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

  const selectedUser = users.find((user) => user.acc_user === selectedUsername) ?? null;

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
    if (!selectedUsername) {
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await permissionsApi.saveUserPermissions({
        username: selectedUsername,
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
    users,
    selectedUsername,
    permissions,
    loading,
    saving,
    search,
    error,
    notice,
    filteredUsers,
    menuTree,
    selectedUser,
    setSelectedUsername,
    setSearch,
    updatePermission,
    toggleAllForMenu,
    handleSave,
    reloadPermissions,
  };
};

export default usePermissionManagement;