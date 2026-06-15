import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { TbChevronDown, TbChevronUp, TbLayoutGrid, TbPlus, TbRefresh } from 'react-icons/tb';
import { PermissionCard } from '../components/rbac/PermissionCard';
import { RbacField, RbacInput, RbacSelect } from '../components/rbac-api/RbacField';
import { rbacMenuApi } from '../services/rbacMenuApi';
import type { AcModule, AdminMenu } from '../types/menuAdmin.types';

type MenuKind = 'parent' | 'child';

type MenuForm = {
  module_id: string;
  menu_code: string;
  menu_name: string;
  route_path: string;
  icon_name: string;
  parent_menu_id: string;
  sort_order: string;
  is_visible: boolean;
};

type ModuleForm = {
  module_code: string;
  module_name: string;
  icon_name: string;
  sort_order: string;
};

const emptyModuleForm = (): ModuleForm => ({
  module_code: '',
  module_name: '',
  icon_name: 'TbLayoutGrid',
  sort_order: String(Math.max(10, 1)),
});

const emptyForm = (moduleId = ''): MenuForm => ({
  module_id: moduleId,
  menu_code: '',
  menu_name: '',
  route_path: '',
  icon_name: 'TbLayoutGrid',
  parent_menu_id: '',
  sort_order: '100',
  is_visible: true,
});

export const MenuManagementPage = () => {
  const [modules, setModules] = useState<AcModule[]>([]);
  const [menus, setMenus] = useState<AdminMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState<MenuForm>(emptyForm());
  const [moduleForm, setModuleForm] = useState<ModuleForm>(emptyModuleForm);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [savingModule, setSavingModule] = useState(false);
  const [menuKind, setMenuKind] = useState<MenuKind>('parent');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [moduleRows, menuRows] = await Promise.all([
        rbacMenuApi.getModules(),
        rbacMenuApi.getAllMenus(),
      ]);
      setModules(moduleRows.filter((m) => m.is_active));
      setMenus(menuRows);
      setForm((prev) => ({
        ...prev,
        module_id: prev.module_id || String(moduleRows[0]?.module_id ?? ''),
      }));
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || 'โหลดข้อมูลเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const moduleById = useMemo(
    () => new Map(modules.map((m) => [m.module_id, m])),
    [modules],
  );

  const parentMenus = useMemo(
    () => menus.filter((m) => m.parent_menu_id == null),
    [menus],
  );

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter(
      (m) =>
        m.menu_code.toLowerCase().includes(q)
        || m.menu_name.toLowerCase().includes(q)
        || (m.route_path ?? '').toLowerCase().includes(q),
    );
  }, [menus, search]);

  const onCreateModule = async (event: FormEvent) => {
    event.preventDefault();
    if (!moduleForm.module_code.trim() || !moduleForm.module_name.trim()) {
      setError('กรุณากรอก module_code และชื่อ module');
      return;
    }

    const sortOrder = Number(moduleForm.sort_order);
    setSavingModule(true);
    setError(null);
    try {
      const created = await rbacMenuApi.createModule({
        module_code: moduleForm.module_code,
        module_name: moduleForm.module_name,
        icon_name: moduleForm.icon_name || undefined,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 100,
      });
      setModules((prev) => [...prev, created].sort((a, b) => a.sort_order - b.sort_order));
      setForm((prev) => ({ ...prev, module_id: String(created.module_id) }));
      setModuleForm(emptyModuleForm());
      setShowModuleForm(false);
      setNotice(`สร้าง Module ${created.module_code} สำเร็จ — เลือกใน dropdown แล้ว`);
      setTimeout(() => setNotice(null), 3500);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || 'สร้าง Module ไม่สำเร็จ');
    } finally {
      setSavingModule(false);
    }
  };

  const startChildUnder = (parent: AdminMenu) => {
    setMenuKind('child');
    setForm((prev) => ({
      ...prev,
      module_id: String(parent.module_id),
      parent_menu_id: String(parent.menu_id),
    }));
    setError(null);
    setNotice(`กำลังเพิ่มเมนูย่อยใต้กลุ่ม ${parent.menu_code}`);
    setTimeout(() => setNotice(null), 2500);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const moduleId = Number(form.module_id);
    const sortOrder = Number(form.sort_order);
    const parentId = menuKind === 'child' && form.parent_menu_id
      ? Number(form.parent_menu_id)
      : null;

    if (!moduleId || !form.menu_code.trim() || !form.menu_name.trim()) {
      setError('กรุณากรอก Module, รหัสเมนู และชื่อเมนู');
      return;
    }

    if (menuKind === 'child' && parentMenus.length > 0 && !parentId) {
      setError('เมนูย่อยต้องเลือกเมนูแม่ (กลุ่ม) — หรือสร้างเมนูหลักก่อน');
      return;
    }

    if (menuKind === 'child' && !form.route_path.trim()) {
      setError('เมนูย่อยควรมี route_path (หน้าที่เปิดจริง)');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const created = await rbacMenuApi.createMenu({
        module_id: moduleId,
        menu_code: form.menu_code,
        menu_name: form.menu_name,
        route_path: form.route_path.trim() || undefined,
        icon_name: form.icon_name || undefined,
        parent_menu_id: parentId,
        sort_order: Number.isFinite(sortOrder) ? sortOrder : 100,
        is_visible: form.is_visible,
      });
      setMenus((prev) => [...prev, created].sort((a, b) => a.sort_order - b.sort_order));
      setNotice(
        menuKind === 'parent'
          ? `สร้างเมนูหลัก (กลุ่ม) ${created.menu_code} สำเร็จ — ต่อไปเพิ่มเมนูย่อยได้`
          : `เพิ่มเมนูย่อย ${created.menu_code} สำเร็จ`,
      );
      setForm(emptyForm(form.module_id));
      setMenuKind(parentId ? 'child' : 'parent');
      if (parentId) {
        setForm((prev) => ({ ...prev, module_id: String(moduleId), parent_menu_id: String(parentId) }));
      }
      window.dispatchEvent(new Event('menuUpdated'));
      setTimeout(() => setNotice(null), 3500);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || 'เพิ่มเมนูไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {(error || notice) && (
        <div className="space-y-2">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</div>
          )}
          {notice && (
            <div className="rounded-xl border border-primary-200 bg-primary-50 px-3 py-2 text-sm text-primary-800">{notice}</div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-500">เมนูทั้งหมด</p>
          <p className="text-2xl font-bold text-slate-900">{menus.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-500">เมนูหลัก</p>
          <p className="text-2xl font-bold text-slate-900">{parentMenus.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-500">Modules</p>
          <p className="text-2xl font-bold text-slate-900">{modules.length}</p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,22rem),minmax(0,1fr)]">
        <div className="space-y-4">
          <PermissionCard title="Module" description="เลือกจากรายการ หรือสร้าง module ใหม่">
            <button
              type="button"
              onClick={() => setShowModuleForm((v) => !v)}
              className="mb-3 flex w-full items-center justify-between rounded-lg border border-dashed border-primary-500 bg-primary-500 px-3 py-2 text-xs font-semibold text-white hover:bg-primary-600"
            >
              <span>+ สร้าง Module ใหม่</span>
              {showModuleForm ? <TbChevronUp size={16} /> : <TbChevronDown size={16} />}
            </button>

            {showModuleForm && (
              <form className="space-y-3 rounded-lg border border-primary-200 bg-primary-50 p-3" onSubmit={onCreateModule}>
                <RbacField label="module_code" hint="เช่น RBAC, STOCK, SALES">
                  <RbacInput
                    value={moduleForm.module_code}
                    onChange={(e) => setModuleForm((prev) => ({ ...prev, module_code: e.target.value.toUpperCase() }))}
                    className="font-mono"
                    placeholder="RBAC"
                    required
                  />
                </RbacField>
                <RbacField label="module_name">
                  <RbacInput
                    value={moduleForm.module_name}
                    onChange={(e) => setModuleForm((prev) => ({ ...prev, module_name: e.target.value }))}
                    placeholder="RBAC & Permissions"
                    required
                  />
                </RbacField>
                <RbacField label="sort_order">
                  <RbacInput
                    type="number"
                    value={moduleForm.sort_order}
                    onChange={(e) => setModuleForm((prev) => ({ ...prev, sort_order: e.target.value }))}
                  />
                </RbacField>
                <button
                  type="submit"
                  disabled={savingModule}
                  className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {savingModule ? 'กำลังสร้าง...' : 'สร้าง Module'}
                </button>
              </form>
            )}

            {!modules.length && !loading && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                ยังไม่มี Module — กดสร้าง Module ใหม่ด้านบนก่อน
              </p>
            )}
          </PermissionCard>

          <PermissionCard title="เพิ่มเมนูใหม่" description="เมนูหลัก = กลุ่มใน sidebar · เมนูย่อย = ลิงก์หน้าจริงใต้กลุ่ม">
          <form className="space-y-3" onSubmit={onSubmit}>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-1">
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuKind('parent');
                    setForm((prev) => ({ ...prev, parent_menu_id: '' }));
                  }}
                  className={
                    menuKind === 'parent'
                      ? 'rounded-md bg-white px-2 py-2 text-xs font-semibold text-slate-900 shadow-sm'
                      : 'rounded-md px-2 py-2 text-xs font-medium text-slate-600 hover:bg-white/60'
                  }
                >
                  เมนูหลัก (กลุ่ม)
                </button>
                <button
                  type="button"
                  onClick={() => setMenuKind('child')}
                  disabled={parentMenus.length === 0}
                  title={parentMenus.length === 0 ? 'สร้างเมนูหลักก่อน' : undefined}
                  className={
                    menuKind === 'child'
                      ? 'rounded-md bg-white px-2 py-2 text-xs font-semibold text-slate-900 shadow-sm'
                      : 'rounded-md px-2 py-2 text-xs font-medium text-slate-600 hover:bg-white/60 disabled:cursor-not-allowed disabled:opacity-50'
                  }
                >
                  เมนูย่อย
                </button>
              </div>
            </div>

            {menuKind === 'parent' ? (
              <p className="text-xs text-slate-600">
                สร้าง<strong>กลุ่ม</strong>ใน sidebar (ไม่ต้องมี path ก็ได้) แล้วค่อยเพิ่มเมนูย่อยภายหลัง
              </p>
            ) : (
              <p className="text-xs text-slate-600">
                เมนูย่อยต้องอยู่ใต้<strong>เมนูหลัก</strong> และควรมี <code className="font-mono">route_path</code>
              </p>
            )}

            <RbacField label="Module">
              <RbacSelect
                value={form.module_id}
                onChange={(e) => setForm((prev) => ({ ...prev, module_id: e.target.value }))}
                required
              >
                <option value="">เลือก module</option>
                {modules.map((m) => (
                  <option key={m.module_id} value={m.module_id}>
                    {m.module_code} — {m.module_name}
                  </option>
                ))}
              </RbacSelect>
            </RbacField>

            <RbacField label="menu_code" hint="ตัวพิมพ์ใหญ่ เช่น RBAC, STOCK_LIST">
              <RbacInput
                value={form.menu_code}
                onChange={(e) => setForm((prev) => ({ ...prev, menu_code: e.target.value.toUpperCase() }))}
                className="font-mono"
                placeholder="RBAC"
                required
              />
            </RbacField>

            <RbacField label="menu_name">
              <RbacInput
                value={form.menu_name}
                onChange={(e) => setForm((prev) => ({ ...prev, menu_name: e.target.value }))}
                placeholder="RBAC Workspace"
                required
              />
            </RbacField>

            <RbacField
              label="route_path"
              hint={menuKind === 'parent' ? 'เว้นว่างได้ถ้าเป็นแค่กลุ่ม (ไม่มีหน้าเปิดเอง)' : 'จำเป็นสำหรับเมนูย่อย เช่น /rbac'}
            >
              <RbacInput
                value={form.route_path}
                onChange={(e) => setForm((prev) => ({ ...prev, route_path: e.target.value }))}
                className="font-mono"
                placeholder={menuKind === 'parent' ? '/rbac (ไม่บังคับ)' : '/rbac'}
                required={menuKind === 'child'}
              />
            </RbacField>

            {menuKind === 'child' && (
              <RbacField label="เมนูแม่ (กลุ่ม)" hint="เลือกเมนูหลักที่สร้างไว้แล้ว">
                <RbacSelect
                  value={form.parent_menu_id}
                  onChange={(e) => setForm((prev) => ({ ...prev, parent_menu_id: e.target.value }))}
                  required
                >
                  <option value="">— เลือกกลุ่ม —</option>
                  {parentMenus.map((m) => (
                    <option key={m.menu_id} value={m.menu_id}>
                      {m.menu_code} — {m.menu_name}
                    </option>
                  ))}
                </RbacSelect>
              </RbacField>
            )}

            <div className="grid grid-cols-2 gap-2">
              <RbacField label="sort_order">
                <RbacInput
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm((prev) => ({ ...prev, sort_order: e.target.value }))}
                />
              </RbacField>
              <RbacField label="แสดงในระบบ">
                <label className="mt-2 flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={(e) => setForm((prev) => ({ ...prev, is_visible: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 accent-primary-500"
                  />
                  is_visible
                </label>
              </RbacField>
            </div>

            <button
              type="submit"
              disabled={saving || !modules.length}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
            >
              <TbPlus size={16} />
              {saving ? 'กำลังบันทึก...' : menuKind === 'parent' ? 'สร้างเมนูหลัก (กลุ่ม)' : 'เพิ่มเมนูย่อย'}
            </button>
          </form>
        </PermissionCard>
        </div>

        <PermissionCard title="รายการเมนู" description="ค้นหาและตรวจสอบเมนูที่มีในระบบ">
          <div className="mb-3 flex gap-2">
            <RbacInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหา code, ชื่อ, path..."
              className="flex-1"
            />
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <TbRefresh size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>

          {loading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
            </div>
          ) : (
            <div className="max-h-[32rem] overflow-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Code</th>
                    <th className="px-3 py-2 text-left">ชื่อ</th>
                    <th className="px-3 py-2 text-left">Path</th>
                    <th className="px-3 py-2 text-left">Module</th>
                    <th className="px-3 py-2 text-right"> </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMenus.map((menu) => {
                    const isParent = menu.parent_menu_id == null;
                    return (
                    <tr key={menu.menu_id} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2 font-mono text-xs font-semibold text-slate-800">
                        {menu.menu_code}
                        {isParent && (
                          <span className="ml-1.5 rounded bg-violet-100 px-1 py-0.5 text-[10px] font-bold text-violet-700">กลุ่ม</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-slate-800">
                        {!isParent && <span className="text-slate-400">↳ </span>}
                        {menu.menu_name}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-slate-600">{menu.route_path || '—'}</td>
                      <td className="px-3 py-2 text-xs text-slate-500">
                        {moduleById.get(menu.module_id)?.module_code ?? menu.module_id}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {isParent && (
                          <button
                            type="button"
                            onClick={() => startChildUnder(menu)}
                            className="rounded-md border border-primary-500 bg-primary-500 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-primary-600"
                          >
                            + เมนูย่อย
                          </button>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                  {!filteredMenus.length && (
                    <tr>
                      <td colSpan={5} className="px-3 py-10 text-center text-slate-500">
                        <TbLayoutGrid className="mx-auto mb-1 opacity-40" size={28} />
                        ไม่พบเมนู
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </PermissionCard>
      </div>
    </div>
  );
};
