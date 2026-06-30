import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { Alert } from '@/utils/sweetalert';
import { toast } from 'sonner';
import * as LucideIcons from 'lucide-react';
import { Search, Save, X, Edit, Trash2, Box, Shield, ToggleLeft, ToggleRight, Users } from 'lucide-react';
import type { RbacModule } from '@/regionAPI/rbac/types';
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

export default function MenusTab() {
  const { refreshUser } = useAuth();
  const [menus, setMenus] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [modules, setModules] = useState<RbacModule[]>([]);
  const [loading, setLoading] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState('');
  const [pickerCoords, setPickerCoords] = useState({ top: 0, left: 0 });

  // Assign Roles Modal
  const [assignModal, setAssignModal] = useState<{ open: boolean; menu: any | null }>({ open: false, menu: null });
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [savingAssign, setSavingAssign] = useState(false);

  // Create Module Modal
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [newModule, setNewModule] = useState({ module_code: '', module_name: '' });
  const [savingModule, setSavingModule] = useState(false);
  const [renamingModuleId, setRenamingModuleId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState('');

  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editMenuId, setEditMenuId] = useState<number | null>(null);

  const [newMenu, setNewMenu] = useState({
    menu_code: '',
    menu_name: '',
    module_id: null as number | null,
    parent_resource_id: null as number | null,
    route_path: '',
    icon: '',
    sort_order: 0,
    is_active: true,
  });

  const iconList = useMemo(() => {
    return Object.keys(LucideIcons).filter(key => {
      return key !== 'createLucideIcon' && key !== 'default' && key !== 'Icon' && key !== 'LucideProps' && /^[A-Z]/.test(key);
    });
  }, []);

  const filteredIcons = useMemo(() => {
    if (!iconSearch) return iconList;
    return iconList.filter(name => name.toLowerCase().includes(iconSearch.toLowerCase()));
  }, [iconList, iconSearch]);

  // จัด All Menus เป็น tree (parent -> child) แล้ว flatten ตามลำดับ DFS พร้อม depth สำหรับ indent
  const orderedMenus = useMemo(() => {
    const byParent = new Map<number | null, any[]>();
    (menus as any[]).forEach((m) => {
      const pid = (m.parent_id ?? null) as number | null;
      if (!byParent.has(pid)) byParent.set(pid, []);
      byParent.get(pid)!.push(m);
    });
    byParent.forEach((arr) => arr.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)));

    const knownIds = new Set((menus as any[]).map((m) => m.menu_id));
    const result: { menu: any; depth: number }[] = [];
    const walk = (parentId: number | null, depth: number) => {
      for (const m of byParent.get(parentId) ?? []) {
        result.push({ menu: m, depth });
        walk(m.menu_id, depth + 1);
      }
    };
    walk(null, 0);
    // เผื่อ node ที่ parent หลุด (orphan) — เอามาต่อท้ายเป็น root
    (menus as any[]).forEach((m) => {
      const pid = (m.parent_id ?? null) as number | null;
      if (pid !== null && !knownIds.has(pid) && !result.some((r) => r.menu.menu_id === m.menu_id)) {
        result.push({ menu: m, depth: 0 });
      }
    });
    return result;
  }, [menus]);

  const getIconComponent = (name: string) => {
    return (LucideIcons as any)[name];
  };

  const fetchMenus = async () => {
    try {
      setLoading(true);
      const data = await rbacAPI.listMenus();
      setMenus(data);
    } catch (error) {
      toast.error('โหลดข้อมูลเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await rbacAPI.listRoles();
      setRoles(data);
    } catch (error) {
      console.error('Failed to load roles', error);
    }
  };

  const fetchModules = async () => {
    try {
      const data = await rbacAPI.listModules();
      setModules(data);
    } catch (error) {
      console.error('Failed to load modules', error);
    }
  };

  useEffect(() => {
    fetchMenus();
    fetchRoles();
    fetchModules();
  }, []);

  const handleSaveMenu = async () => {
    if (!newMenu.menu_code || !newMenu.menu_name) {
      toast.error('กรุณากรอก Code และ Name');
      return;
    }
    try {
      setLoading(true);
      if (isEditing && editMenuId) {
        await rbacAPI.updateMenu(editMenuId, newMenu);
        await auditLogger.logAction('UPDATE', 'SETUP_RBAC_MENU', newMenu.menu_code || String(editMenuId), 'แก้ไขเมนู', []);
        toast.success('อัปเดตเมนูสำเร็จ');
      } else {
        await rbacAPI.createMenu(newMenu);
        await auditLogger.logAction('CREATE', 'SETUP_RBAC_MENU', newMenu.menu_code || newMenu.menu_name, 'สร้างเมนูใหม่', []);
        toast.success('สร้างเมนูสำเร็จ (ระบบจะเพิ่มสิทธิ์ VIEW ให้อัตโนมัติ)');
      }
      handleCancelEdit();
      fetchMenus();
      await refreshUser(); // Refresh user session to update sidebar icons immediately
    } catch (error) {
      toast.error(isEditing ? 'อัปเดตเมนูไม่สำเร็จ' : 'สร้างเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveModule = async () => {
    if (!newModule.module_code || !newModule.module_name) {
      toast.error('กรุณากรอก Code และ Name');
      return;
    }
    try {
      setSavingModule(true);
      await rbacAPI.createModule(newModule);
      await auditLogger.logAction('CREATE', 'SETUP_RBAC_MODULE', newModule.module_code || newModule.module_name, 'สร้าง Module ใหม่', []);
      toast.success('สร้าง Module สำเร็จ');
      setShowModuleModal(false);
      setNewModule({ module_code: '', module_name: '' });
      fetchModules();
    } catch (error) {
      toast.error('สร้าง Module ไม่สำเร็จ');
    } finally {
      setSavingModule(false);
    }
  };

  const handleRenameModule = async (moduleId: number) => {
    if (!renameValue.trim()) return;
    try {
      await rbacAPI.updateModule(moduleId, { module_name: renameValue.trim() });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_MODULE', String(moduleId), 'เปลี่ยนชื่อ Module', []);
      toast.success('เปลี่ยนชื่อ Module สำเร็จ');
      setRenamingModuleId(null);
      fetchModules();
    } catch {
      toast.error('เปลี่ยนชื่อไม่สำเร็จ');
    }
  };

  const handleEditClick = (menu: any) => {
    setIsEditing(true);
    setEditMenuId(menu.menu_id);
    setNewMenu({
      menu_code: menu.menu_code || '',
      menu_name: menu.menu_name || '',
      module_id: menu.module_id || null,
      parent_resource_id: menu.parent_id ?? menu.parent_resource_id ?? null,
      route_path: menu.route_path || '',
      icon: menu.icon || '',
      sort_order: menu.sort_order || 0,
      is_active: menu.is_active !== false,
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditMenuId(null);
    setNewMenu({ menu_code: '', menu_name: '', module_id: null, parent_resource_id: null, route_path: '', icon: '', sort_order: 0, is_active: true });
  };

  const handleDeleteClick = async (menuId: number, menuName: string) => {
    const isConfirmed = await Alert.confirm('ยืนยันการลบ', `คุณต้องการลบเมนู "${menuName}" ใช่หรือไม่?`);
    if (!isConfirmed) return;
    try {
      setLoading(true);
      await rbacAPI.deleteMenu(menuId);
      await auditLogger.logAction('DELETE', 'SETUP_RBAC_MENU', String(menuId), `ลบเมนู: ${menuName}`, []);
      toast.success('ลบเมนูสำเร็จ');
      if (editMenuId === menuId) handleCancelEdit();
      fetchMenus();
    } catch (error) {
      toast.error('ลบเมนูไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMenu = async (menuId: number, menuName: string, currentActive: boolean) => {
    try {
      await rbacAPI.toggleMenuStatus(menuId);
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_MENU', String(menuId), `เปลี่ยนสถานะเมนู: ${menuName} เป็น ${currentActive ? 'ปิด' : 'เปิด'}`, []);
      toast.success(`${currentActive ? 'ปิด' : 'เปิด'}เมนู "${menuName}" สำเร็จ`);
      fetchMenus();
    } catch (error) {
      toast.error('เปลี่ยนสถานะเมนูไม่สำเร็จ');
    }
  };

  // สลับลำดับกับเมนูพี่น้อง (parent เดียวกัน) ที่อยู่ก่อน/หลัง
  const handleMove = async (menu: any, direction: 'up' | 'down') => {
    const siblings = (menus as any[])
      .filter((m) => (m.parent_id ?? null) === (menu.parent_id ?? null))
      .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    const idx = siblings.findIndex((m) => m.menu_id === menu.menu_id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblings.length) return; // สุดขอบแล้ว

    const other = siblings[swapIdx];
    const toPayload = (m: any, sortOrder: number) => ({
      module_id: m.module_id ?? null,
      parent_resource_id: m.parent_id ?? m.parent_resource_id ?? null,
      menu_code: m.menu_code,
      menu_name: m.menu_name,
      route_path: m.route_path ?? '',
      icon: m.icon ?? '',
      sort_order: sortOrder,
      is_active: m.is_active !== false,
    });

    try {
      await rbacAPI.updateMenu(menu.menu_id, toPayload(menu, other.sort_order ?? 0));
      await rbacAPI.updateMenu(other.menu_id, toPayload(other, menu.sort_order ?? 0));
      fetchMenus();
      await refreshUser();
    } catch (error) {
      toast.error('ย้ายลำดับไม่สำเร็จ');
    }
  };

  const handleOpenAssign = (menu: any) => {
    setAssignModal({ open: true, menu });
    // Pre-select roles already assigned to this menu
    setSelectedRoleIds(Array.isArray(menu.role_ids) ? menu.role_ids.filter(Boolean) : []);
  };

  const handleCloseAssign = () => {
    setAssignModal({ open: false, menu: null });
    setSelectedRoleIds([]);
  };

  const handleSaveAssign = async () => {
    if (!assignModal.menu) return;
    try {
      setSavingAssign(true);
      await rbacAPI.assignMenuPermissions({
        menu_id: assignModal.menu.menu_id,
        role_ids: selectedRoleIds,
      });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_MENU', String(assignModal.menu.menu_id), `กำหนด Role ให้เมนู: ${assignModal.menu.menu_name} (จำนวน ${selectedRoleIds.length} Role)`, []);
      toast.success(`กำหนด Role ให้เมนู "${assignModal.menu.menu_name}" สำเร็จ`);
      handleCloseAssign();
      fetchMenus();
    } catch (error) {
      toast.error('กำหนด Role ไม่สำเร็จ');
    } finally {
      setSavingAssign(false);
    }
  };

  const toggleRoleSelection = (roleId: number) => {
    setSelectedRoleIds(prev =>
      prev.includes(roleId) ? prev.filter(id => id !== roleId) : [...prev, roleId]
    );
  };

  return (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Menu Management</h2>
        <span className="text-xs text-slate-500 font-medium">Manage sidebar menus and routes</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Create/Edit Menu */}
        <div className="lg:col-span-1 rounded-2xl border border-slate-100 bg-white p-6 flex flex-col h-fit">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4 relative z-10">
            <div>
              <h3 className="text-sm font-bold text-slate-800">
                {isEditing ? 'Edit Menu' : 'Create New Menu'}
              </h3>
              <p className="text-[10px] text-slate-500 mt-1 font-medium uppercase tracking-wider">
                {isEditing ? 'Update menu settings' : 'Add to sidebar'}
              </p>
            </div>
            {isEditing && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-amber-700">
                Editing
              </span>
            )}
          </div>

          <div className="flex flex-col gap-4 relative z-10">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Module</label>
                <button
                  type="button"
                  onClick={() => setShowModuleModal(true)}
                  className="text-[10px] text-primary-600 hover:text-primary-700 font-bold flex items-center gap-1 bg-primary-50 px-2 py-0.5 rounded-md transition-colors"
                >
                  + New Module
                </button>
              </div>
              <select
                value={newMenu.module_id || ''}
                onChange={(e) => setNewMenu({ ...newMenu, module_id: e.target.value ? Number(e.target.value) : null })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
              >
                <option value="">-- No Module (Standalone) --</option>
                {modules.map((mod) => (
                  <option key={mod.module_id} value={mod.module_id}>
                    {mod.module_name} ({mod.module_code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">เมนูแม่ (Parent)</label>
              <select
                value={newMenu.parent_resource_id || ''}
                onChange={(e) => setNewMenu({ ...newMenu, parent_resource_id: e.target.value ? Number(e.target.value) : null })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
              >
                <option value="">-- ไม่มี (เมนูระดับบนสุด) --</option>
                {menus
                  .filter((m: any) => m.menu_id !== editMenuId)
                  .map((m: any) => (
                    <option key={m.menu_id} value={m.menu_id}>
                      {m.menu_name} ({m.menu_code})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Menu Code <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={newMenu.menu_code}
                onChange={(e) => setNewMenu({ ...newMenu, menu_code: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. DASHBOARD"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Menu Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={newMenu.menu_name}
                onChange={(e) => setNewMenu({ ...newMenu, menu_name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. Dashboard"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Route Path</label>
              <input
                type="text"
                value={newMenu.route_path}
                onChange={(e) => setNewMenu({ ...newMenu, route_path: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none font-mono text-xs"
                placeholder="e.g. /dashboard"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Sort Order</label>
              <input
                type="number"
                value={newMenu.sort_order}
                onChange={(e) => setNewMenu({ ...newMenu, sort_order: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="0"
              />
            </div>
            <div className="relative">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Icon</label>
              <div className="flex gap-2 items-center">
                <input
                  type="text"
                  value={newMenu.icon}
                  onChange={(e) => setNewMenu({ ...newMenu, icon: e.target.value })}
                  className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                  placeholder="e.g. LayoutDashboard"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                    setPickerCoords({ top: rect.bottom + 8, left: rect.left - 260 });
                    setShowIconPicker(!showIconPicker);
                  }}
                  className="shrink-0 flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white rounded-xl w-10 h-10 transition-colors"
                  title="Search Icon"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {showIconPicker && (
                <div className="fixed inset-0 z-[9998]" onClick={() => { setShowIconPicker(false); setIconSearch(''); }} />
              )}

              {showIconPicker && (
                <div
                  className="fixed z-[9999] w-[300px] sm:w-[350px] bg-white/95 backdrop-blur-xl border border-slate-200 rounded-xl flex flex-col h-[350px] overflow-hidden animate-in fade-in slide-in-from-top-2"
                  style={{ top: pickerCoords.top, left: pickerCoords.left }}
                >
                  <div className="p-3 border-b border-slate-100 bg-slate-50/80">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={iconSearch}
                        onChange={(e) => setIconSearch(e.target.value)}
                        placeholder="ค้นหาไอคอน (ภาษาอังกฤษ)..."
                        className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:border-primary-400 focus:outline-none"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                    {filteredIcons.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-xs text-slate-500 font-medium">ไม่พบไอคอนที่ค้นหา</div>
                    ) : (
                      <div className="grid grid-cols-5 gap-2">
                        {filteredIcons.map((iconName) => {
                          const IconComp = getIconComponent(iconName);
                          if (!IconComp) return null;
                          const isSelected = newMenu.icon === iconName;
                          return (
                            <button
                              key={iconName}
                              type="button"
                              onClick={() => {
                                setNewMenu({ ...newMenu, icon: iconName });
                                setShowIconPicker(false);
                                setIconSearch('');
                              }}
                              className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-200 group ${
                                isSelected
                                  ? 'bg-primary-500 text-white transform scale-110 z-10 relative'
                                  : 'hover:bg-primary-50 text-slate-600 hover:text-primary-600 border border-transparent hover:border-primary-100'
                              }`}
                              title={iconName}
                            >
                              <IconComp className={`w-5 h-5 mb-1 transition-transform ${!isSelected && 'group-hover:scale-110'}`} strokeWidth={isSelected ? 2.5 : 2} />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between pt-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Active</label>
              <button
                type="button"
                onClick={() => setNewMenu({ ...newMenu, is_active: !newMenu.is_active })}
                className={`flex items-center gap-2 text-xs font-bold transition-colors ${newMenu.is_active ? 'text-emerald-600' : 'text-slate-400'}`}
              >
                {newMenu.is_active
                  ? <ToggleRight className="w-7 h-7" />
                  : <ToggleLeft className="w-7 h-7" />}
                {newMenu.is_active ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 flex gap-2 pt-4 border-t border-slate-100">
              <button
                onClick={handleSaveMenu}
                disabled={loading}
                className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {loading ? 'Saving...' : (isEditing ? 'Update Menu' : 'Save Menu')}
              </button>
              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  disabled={loading}
                  className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        {/* List Menus */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 flex flex-col h-[680px]">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">All Menus</h3>
              <p className="text-[10px] text-slate-500 mt-1 font-medium uppercase tracking-wider">Manage system menus</p>
            </div>
            <span className="inline-flex items-center rounded-lg bg-slate-50 px-3 py-1 text-[10px] font-bold text-slate-500 border border-slate-100">
              {menus.length} Menus
            </span>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-3">
            {menus.length === 0 && !loading && (
              <div className="flex h-full flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                <Box className="w-12 h-12 text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-500">No menus found</p>
                <p className="mt-2 text-xs text-slate-400">Create your first menu from the form on the left.</p>
              </div>
            )}

            {orderedMenus.map(({ menu: m, depth }) => {
              const FoundIcon = getIconComponent(m.icon);
              const isActiveEdit = editMenuId === m.menu_id;

              return (
                <div
                  key={m.menu_id}
                  style={depth > 0 ? { marginLeft: depth * 24 } : undefined}
                  className={`group relative flex justify-between items-center border rounded-2xl p-4 transition-all duration-300 ${
                    depth > 0 ? 'border-l-4 border-l-primary-200' : ''
                  } ${
                    isActiveEdit
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-slate-100 bg-white hover:border-slate-300'
                  }`}
                >
                  {/* Left: icon + info */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center mt-0.5 transition-colors ${
                      isActiveEdit ? 'bg-primary-500 text-white' : 'bg-slate-50 border border-slate-100 text-slate-500 group-hover:bg-slate-100'
                    }`}>
                      {FoundIcon ? <FoundIcon strokeWidth={2} className="w-5 h-5" /> : <Box className="w-5 h-5 opacity-50" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      {/* Row 1: name + code + status */}
                      <div className="flex items-center gap-1.5 mb-1">
                        <p className={`text-sm font-bold truncate ${isActiveEdit ? 'text-primary-800' : 'text-slate-800 group-hover:text-primary-600'}`}>
                          {m.menu_name}
                        </p>
                        <span className="shrink-0 px-1.5 py-0.5 bg-slate-100 border border-slate-200 text-slate-600 rounded font-mono text-[9px] font-bold tracking-widest">
                          {m.menu_code}
                        </span>
                        <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          m.is_active ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-400 border border-red-100'
                        }`}>
                          {m.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      {/* Row 2: route */}
                      <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mb-1.5 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 shrink-0" />
                        {m.route_path || 'No Route'}
                      </p>
                      {/* Row 3: action chips */}
                      {m.actions?.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {m.actions.map((act: string) => (
                            <span key={act} className="px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded text-[9px] font-bold uppercase tracking-wide">
                              {act}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: action buttons */}
                  <div className="flex flex-col items-end gap-2 shrink-0 self-start">
                    <div className="flex gap-1.5">
                      {/* Move Up */}
                      <button
                        onClick={() => handleMove(m, 'up')}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 rounded-full transition-all"
                        title="ย้ายขึ้น"
                      >
                        <LucideIcons.ChevronUp className="w-4 h-4" />
                      </button>
                      {/* Move Down */}
                      <button
                        onClick={() => handleMove(m, 'down')}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 rounded-full transition-all"
                        title="ย้ายลง"
                      >
                        <LucideIcons.ChevronDown className="w-4 h-4" />
                      </button>
                      {/* Assign Roles Button */}
                      <button
                        onClick={() => handleOpenAssign(m)}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 rounded-full transition-all"
                        title="กำหนด Role ที่เข้าถึงได้"
                      >
                        <Users className="w-3.5 h-3.5" />
                      </button>
                      {/* Toggle Active */}
                      <button
                        onClick={() => handleToggleMenu(m.menu_id, m.menu_name, m.is_active)}
                        className={`flex items-center justify-center w-8 h-8 border rounded-full transition-all ${
                          m.is_active
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-red-50 hover:text-red-500 hover:border-red-200'
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200'
                        }`}
                        title={m.is_active ? 'ปิดการใช้งานเมนู' : 'เปิดการใช้งานเมนู'}
                      >
                        {m.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      {/* Edit */}
                      <button
                        onClick={() => handleEditClick(m)}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200 rounded-full transition-all"
                        title="แก้ไขเมนู"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      {/* Delete */}
                      <button
                        onClick={() => handleDeleteClick(m.menu_id, m.menu_name)}
                        className="flex items-center justify-center w-8 h-8 bg-slate-50 border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 rounded-full transition-all"
                        title="ลบเมนู"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===== Assign Roles Modal ===== */}
      {assignModal.open && assignModal.menu && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-modal bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={handleCloseAssign}
          />
          {/* Modal */}
          <div className="fixed z-modal-content inset-0 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto w-full max-w-md bg-white rounded-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-500 text-white flex items-center justify-center">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Assign Roles</p>
                    <p className="text-[10px] text-slate-500 font-medium">
                      เมนู: <span className="text-primary-600 font-bold">{assignModal.menu.menu_name}</span>
                    </p>
                  </div>
                </div>
                <button onClick={handleCloseAssign} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-4 max-h-[400px] overflow-y-auto custom-scrollbar">
                <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                  เลือก Role ที่จะสามารถเห็นและเข้าถึงเมนูนี้ได้ใน Sidebar
                </p>
                {roles.length === 0 ? (
                  <div className="text-center text-sm text-slate-400 py-8">ยังไม่มี Role ในระบบ</div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {roles.map((role: any) => {
                      const isSelected = selectedRoleIds.includes(role.role_id);
                      return (
                        <button
                          key={role.role_id}
                          type="button"
                          onClick={() => toggleRoleSelection(role.role_id)}
                          className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-200 ${
                            isSelected
                              ? 'bg-primary-50 border-primary-300'
                              : 'bg-slate-50 border-slate-100 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isSelected ? 'bg-primary-500 text-white' : 'bg-white border border-slate-200 text-slate-400'
                            }`}>
                              <Shield className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <p className={`text-xs font-bold ${isSelected ? 'text-primary-700' : 'text-slate-700'}`}>
                                {role.role_name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-mono">{role.role_code}</p>
                            </div>
                          </div>
                          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                            isSelected ? 'bg-primary-500 border-primary-500' : 'border-slate-300'
                          }`}>
                            {isSelected && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
                <button
                  onClick={handleCloseAssign}
                  className="flex-1 bg-white border border-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleSaveAssign}
                  disabled={savingAssign}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2 shadow-primary-200"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingAssign ? 'กำลังบันทึก...' : `บันทึก (${selectedRoleIds.length} Role)`}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ===== Create Module Modal ===== */}
      {showModuleModal && (
        <>
          <div className="fixed inset-0 z-[200] bg-black/40 backdrop-blur-sm" onClick={() => setShowModuleModal(false)} />
          <div className="fixed z-modal-content inset-0 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto w-full max-w-md bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary-500 text-white flex items-center justify-center">
                    <Box className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">จัดการ Module</p>
                    <p className="text-[10px] text-slate-400">เพิ่มหรือเปลี่ยนชื่อหมวดหมู่เมนู</p>
                  </div>
                </div>
                <button onClick={() => setShowModuleModal(false)} className="rounded-lg p-1.5 hover:bg-slate-100 text-slate-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Existing modules */}
              {modules.length > 0 && (
                <div className="px-6 pt-4 pb-2">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Module ที่มีอยู่</p>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {modules.map((mod) => (
                      <div key={mod.module_id} className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                        <span className="shrink-0 font-mono text-[10px] font-bold text-primary-600 bg-primary-50 rounded px-1.5 py-0.5">{mod.module_code}</span>
                        {renamingModuleId === mod.module_id ? (
                          <>
                            <input
                              autoFocus
                              type="text"
                              value={renameValue}
                              onChange={(e) => setRenameValue(e.target.value)}
                              onKeyDown={(e) => { if (e.key === 'Enter') handleRenameModule(mod.module_id); if (e.key === 'Escape') setRenamingModuleId(null); }}
                              className="flex-1 rounded-lg border border-primary-300 bg-white px-2 py-1 text-xs outline-none focus:ring-2 focus:ring-primary-100"
                            />
                            <button onClick={() => handleRenameModule(mod.module_id)} className="rounded-lg bg-primary-500 px-2 py-1 text-[10px] font-bold text-white hover:bg-primary-600">บันทึก</button>
                            <button onClick={() => setRenamingModuleId(null)} className="rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-100">ยกเลิก</button>
                          </>
                        ) : (
                          <>
                            <span className="flex-1 text-xs font-medium text-slate-700">{mod.module_name}</span>
                            <button
                              onClick={() => { setRenamingModuleId(mod.module_id); setRenameValue(mod.module_name); }}
                              className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-primary-500 transition-colors"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 pt-4 flex flex-col gap-4 border-t border-slate-100 mt-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">สร้าง Module ใหม่</p>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Module Code <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newModule.module_code}
                    onChange={(e) => setNewModule({ ...newModule, module_code: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none font-mono"
                    placeholder="เช่น PARAMETERS"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">ชื่อ Module <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={newModule.module_name}
                    onChange={(e) => setNewModule({ ...newModule, module_name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                    placeholder="เช่น ตั้งค่าระบบ"
                  />
                </div>
              </div>

              <div className="flex gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
                <button onClick={() => setShowModuleModal(false)} className="flex-1 bg-white border border-slate-200 text-slate-600 font-bold py-2.5 rounded-xl text-xs hover:bg-slate-50 transition-colors">
                  ปิด
                </button>
                <button
                  onClick={handleSaveModule}
                  disabled={savingModule}
                  className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingModule ? 'กำลังสร้าง...' : 'สร้าง Module'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
