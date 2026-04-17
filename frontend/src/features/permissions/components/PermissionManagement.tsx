import { Fragment, useEffect, useMemo, useState } from 'react';
import { TbCheck, TbDeviceFloppy, TbLock, TbRefresh, TbSearch, TbShieldHalfFilled, TbUser } from 'react-icons/tb';
import { permissionsApi } from '../services/permissionsApi';
import type { PermissionFlags, PermissionMenu, PermissionUser } from '../types';

const permissionColumns: Array<{ key: keyof PermissionFlags; label: string; short: string }> = [
  { key: 'can_view', label: 'ดูข้อมูล', short: 'ดู' },
  { key: 'can_create', label: 'เพิ่ม', short: 'เพิ่ม' },
  { key: 'can_update', label: 'แก้ไข', short: 'แก้' },
  { key: 'can_delete', label: 'ลบ', short: 'ลบ' },
  { key: 'can_export', label: 'ส่งออก', short: 'ส่งออก' },
  { key: 'can_print', label: 'พิมพ์', short: 'พิมพ์' },
  { key: 'can_approve', label: 'อนุมัติ', short: 'อนุมัติ' },
];

const emptyPermissionFlags = (): PermissionFlags => ({
  can_view: false,
  can_create: false,
  can_update: false,
  can_delete: false,
  can_export: false,
  can_print: false,
  can_approve: false,
});

const PermissionManagement = () => {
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

  const menuTree = useMemo(() => {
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

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-stone-200 bg-gradient-to-r from-stone-950 via-stone-900 to-amber-950 px-8 py-7 text-white shadow-xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-amber-200">
              <TbShieldHalfFilled size={16} />
              สิทธิ์การใช้งานระบบ
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight">จัดการสิทธิ์รายผู้ใช้</h1>
              <p className="mt-2 text-sm text-stone-300">
                เลือกผู้ใช้ทางซ้าย แล้วกำหนดสิทธิ์ตามเมนูทางขวาได้ทันที ทั้งดู เพิ่ม แก้ไข ลบ ส่งออก พิมพ์ และอนุมัติ
              </p>
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-stone-100 sm:grid-cols-2">
            <div>
              <div className="text-stone-400">จำนวนผู้ใช้</div>
              <div className="mt-1 text-2xl font-bold text-white">{users.length}</div>
            </div>
            <div>
              <div className="text-stone-400">จำนวนเมนู</div>
              <div className="mt-1 text-2xl font-bold text-white">{menus.length}</div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm">
          <div className="border-b border-stone-100 px-5 py-5">
            <div className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
              <TbSearch size={18} className="text-stone-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ค้นหาชื่อหรือ username"
                className="w-full bg-transparent text-sm text-stone-700 outline-none placeholder:text-stone-400"
              />
            </div>
          </div>

          <div className="max-h-[70vh] overflow-y-auto p-3">
            <div className="space-y-2">
              {filteredUsers.map((user) => {
                const active = user.acc_user === selectedUsername;
                return (
                  <button
                    key={user.acc_user}
                    type="button"
                    onClick={() => setSelectedUsername(user.acc_user)}
                    className={`w-full rounded-2xl border px-4 py-4 text-left transition-all ${
                      active
                        ? 'border-amber-300 bg-amber-50 shadow-sm'
                        : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 rounded-xl p-2 ${active ? 'bg-amber-500 text-white' : 'bg-stone-100 text-stone-500'}`}>
                        <TbUser size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-bold text-stone-900">
                          {user.acc_fname} {user.acc_lname}
                        </div>
                        <div className="truncate text-xs text-stone-500">@{user.acc_user}</div>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-stone-600">
                            {user.acc_duty || 'ไม่ระบุตำแหน่ง'}
                          </span>
                          {user.on_off && (
                            <span className={`rounded-full px-2.5 py-1 ${user.on_off === 'on' ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-600'}`}>
                              {user.on_off === 'on' ? 'ใช้งานอยู่' : 'ปิดใช้งาน'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}

              {filteredUsers.length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-300 px-4 py-8 text-center text-sm text-stone-500">
                  ไม่พบผู้ใช้ที่ค้นหา
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-stone-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">ผู้ใช้ที่เลือก</div>
              <div className="mt-2 text-2xl font-bold text-stone-900">
                {selectedUser ? `${selectedUser.acc_fname} ${selectedUser.acc_lname}` : 'ยังไม่ได้เลือกผู้ใช้'}
              </div>
              {selectedUser && (
                <div className="mt-1 text-sm text-stone-500">
                  @{selectedUser.acc_user} · {selectedUser.acc_duty || 'ไม่ระบุตำแหน่ง'}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setReloadVersion((current) => current + 1)}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:border-stone-300 hover:bg-stone-50"
              >
                <TbRefresh size={18} />
                รีเฟรช
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={!selectedUsername || saving}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                <TbDeviceFloppy size={18} />
                {saving ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์'}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0">
              <thead>
                <tr className="bg-stone-50 text-left text-xs uppercase tracking-[0.18em] text-stone-500">
                  <th className="sticky left-0 z-10 min-w-[280px] border-b border-stone-200 bg-stone-50 px-6 py-4">เมนู</th>
                  <th className="border-b border-stone-200 px-3 py-4 text-center">ทั้งหมด</th>
                  {permissionColumns.map((column) => (
                    <th key={column.key} className="border-b border-stone-200 px-3 py-4 text-center">{column.short}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {menuTree.map((parent) => (
                  <Fragment key={parent.id}>
                    <tr key={`parent-${parent.id}`} className="bg-stone-950 text-white">
                      <td className="sticky left-0 z-10 border-b border-stone-800 bg-stone-950 px-6 py-4">
                        <div className="flex items-center gap-3 font-semibold">
                          <span className="rounded-xl bg-white/10 p-2 text-amber-300">
                            <TbLock size={16} />
                          </span>
                          <div>
                            <div>{parent.name}</div>
                            <div className="text-xs font-normal text-stone-400">{parent.code}</div>
                          </div>
                        </div>
                      </td>
                      <td className="border-b border-stone-800 px-3 py-4 text-center text-xs text-stone-300">หมวดเมนู</td>
                      {permissionColumns.map((column) => (
                        <td key={`parent-${parent.id}-${column.key}`} className="border-b border-stone-800 px-3 py-4 text-center text-xs text-stone-500">-</td>
                      ))}
                    </tr>

                    {parent.children.map((menu) => {
                      const current = permissions[menu.id] || emptyPermissionFlags();
                      const allEnabled = permissionColumns.every((column) => current[column.key]);

                      return (
                        <tr key={menu.id} className="group hover:bg-amber-50/40">
                          <td className="sticky left-0 z-10 border-b border-stone-100 bg-white px-6 py-4 group-hover:bg-amber-50/40">
                            <div className="flex items-start gap-3 pl-5">
                              <span className="mt-0.5 rounded-xl bg-stone-100 p-2 text-stone-500">
                                <TbCheck size={15} />
                              </span>
                              <div>
                                <div className="font-medium text-stone-900">{menu.name}</div>
                                <div className="text-xs text-stone-500">{menu.path || menu.code}</div>
                              </div>
                            </div>
                          </td>
                          <td className="border-b border-stone-100 px-3 py-4 text-center">
                            <input
                              type="checkbox"
                              checked={allEnabled}
                              onChange={(event) => toggleAllForMenu(menu.id, event.target.checked)}
                              className="h-4 w-4 rounded border-stone-300 text-amber-500 focus:ring-amber-500"
                            />
                          </td>
                          {permissionColumns.map((column) => (
                            <td key={`${menu.id}-${column.key}`} className="border-b border-stone-100 px-3 py-4 text-center">
                              <input
                                type="checkbox"
                                checked={current[column.key]}
                                onChange={(event) => updatePermission(menu.id, column.key, event.target.checked)}
                                className="h-4 w-4 rounded border-stone-300 text-amber-500 focus:ring-amber-500"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PermissionManagement;