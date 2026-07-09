import { PageTitle, SectionTitle } from '@/components';
import { useState, useEffect } from 'react';
import { TbPlus, TbPencil, TbTrash, TbList, TbChevronDown, TbChevronRight, TbReload, TbX, TbSearch } from 'react-icons/tb';
import { menuManagementApi } from '@/regionAPI/rbac/menu_management';
import { getIconComponent } from '@/utils/ui/iconMapper';
import type { Menu } from '@/regionAPI/rbac/menu_management/types';
import type { MenuModule } from '@/regionAPI/rbac/menu_management';

type MenuFormData = {
  module_id: string;
  code: string;
  name: string;
  parent_id: string;
  order_num: string;
};

type ModuleFormData = {
  code: string;
  name: string;
  sort_order: string;
};

const emptyFormData: MenuFormData = {
  module_id: '',
  code: '',
  name: '',
  parent_id: '',
  order_num: '10',
};

const emptyModuleFormData: ModuleFormData = {
  code: '',
  name: '',
  sort_order: '10',
};

const MenuManagement = () => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [modules, setModules] = useState<MenuModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState<MenuFormData>(emptyFormData);
  const [moduleFormError, setModuleFormError] = useState('');
  const [moduleFormData, setModuleFormData] = useState<ModuleFormData>(emptyModuleFormData);
  const [moduleSubmitting, setModuleSubmitting] = useState(false);

  // โหลดเมนูทั้งหมด
  const loadMenus = async () => {
    try {
      setLoading(true);
      const [menuRows, moduleRows] = await Promise.all([
        menuManagementApi.getAllMenus(),
        menuManagementApi.getModules(),
      ]);
      setMenus(menuRows.sort((a, b) => a.order_num - b.order_num));
      setModules(moduleRows);
    } catch (error: any) {
      console.error('Failed to load menu-management data:', error);
      setMenus([]);
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenus();
  }, []);

  // Auto-expand all sections on first load
  useEffect(() => {
    if (menus.length > 0) {
      const mainMenuIds = menus.filter((m) => m.parent_id === null).map((m) => m.id);
      setExpandedSections(new Set(mainMenuIds));
    }
  }, [menus.length]);

  // ตอนกำลังค้นหา: กาง section ที่ยังแสดงอยู่ทั้งหมด เพื่อให้เห็นเมนูย่อยที่ match ทันที
  useEffect(() => {
    if (searchTerm.trim()) {
      const visibleIds = menus.filter((m) => m.parent_id === null).map((m) => m.id);
      setExpandedSections(new Set(visibleIds));
    }
  }, [searchTerm, menus]);

  const allParentMenus = menus.filter((m) => m.parent_id === null);
  const subMenuCount = menus.filter((m) => m.parent_id !== null).length;

  // ค้นหา: จับ code/name/path ทั้งเมนูหลักและเมนูย่อย — ถ้าเมนูหลักหรือเมนูย่อย
  // ตัวใดตัวหนึ่ง match ให้แสดงเมนูหลักนั้น (เพื่อเห็น context เมนูย่อยด้วย)
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const menuMatches = (m: Menu) =>
    m.name.toLowerCase().includes(normalizedSearch) ||
    m.code.toLowerCase().includes(normalizedSearch) ||
    (m.path ?? '').toLowerCase().includes(normalizedSearch);

  const parentMenus = !normalizedSearch
    ? allParentMenus
    : allParentMenus.filter(
        (parent) =>
          menuMatches(parent) ||
          menus.some((m) => m.parent_id === parent.id && menuMatches(m)),
      );

  // Toggle expand/collapse section
  const toggleSection = (menuId: number) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(menuId)) {
        newSet.delete(menuId);
      } else {
        newSet.add(menuId);
      }
      return newSet;
    });
  };

  // Get sub menus (กรองตาม search: ถ้าเมนูหลักไม่ match เอง โชว์เฉพาะเมนูย่อยที่ match)
  const getSubMenus = (parentId: number) => {
    const subs = menus
      .filter((m) => m.parent_id === parentId)
      .sort((a, b) => a.order_num - b.order_num);
    if (!normalizedSearch) return subs;
    const parent = menus.find((m) => m.id === parentId);
    if (parent && menuMatches(parent)) return subs; // เมนูหลัก match → โชว์ย่อยทั้งหมด
    return subs.filter(menuMatches);
  };

  const openCreateModal = () => {
    const firstModule = modules.length > 0 ? modules[0] : null;
    setEditingMenu(null);
    setFormError('');
    setFormData({
      ...emptyFormData,
      module_id: firstModule ? String(firstModule.id) : '',
      order_num: String(menus.length + 1),
    });
    setShowModal(true);
  };

  const openCreateSubMenuModal = (parentMenu: Menu) => {
    setEditingMenu(null);
    setFormError('');
    setFormData({
      module_id: String(parentMenu.module_id || ''),
      code: '',
      name: '',
      parent_id: String(parentMenu.id),
      order_num: String(getSubMenus(parentMenu.id).length + 1),
    });
    setShowModal(true);
  };

  const openEditModal = (menu: Menu) => {
    setEditingMenu(menu);
    setFormError('');
    setFormData({
      module_id: String(menu.module_id || ''),
      code: menu.code,
      name: menu.name,
      parent_id: menu.parent_id === null ? '' : String(menu.parent_id),
      order_num: String(menu.order_num || 0),
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMenu(null);
    setFormError('');
    setFormData(emptyFormData);
  };

  const closeModuleModal = () => {
    setShowModuleModal(false);
    setModuleFormError('');
    setModuleFormData(emptyModuleFormData);
  };

  const openCreateModuleModal = () => {
    setModuleFormError('');
    setModuleFormData({
      ...emptyModuleFormData,
      sort_order: String(modules.length + 1),
    });
    setShowModuleModal(true);
  };

  const handleCreateModule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const code = moduleFormData.code.trim();
    const name = moduleFormData.name.trim();
    const sortOrder = Number(moduleFormData.sort_order);

    if (!code) {
      setModuleFormError('กรุณาระบุรหัส Module');
      return;
    }
    if (!name) {
      setModuleFormError('กรุณาระบุชื่อ Module');
      return;
    }
    if (!Number.isFinite(sortOrder)) {
      setModuleFormError('กรุณาระบุลำดับให้ถูกต้อง');
      return;
    }

    setModuleFormError('');
    setModuleSubmitting(true);
    try {
      await menuManagementApi.createModule({
        module_code: code,
        module_name: name,
        sort_order: sortOrder,
      });
      
      await loadMenus();
      closeModuleModal();
    } catch (error: any) {
      setModuleFormError(error?.message || 'สร้าง Module ไม่สำเร็จ');
    } finally {
      setModuleSubmitting(false);
    }
  };

  const handleDelete = async (menu: Menu) => {
    const confirmed = window.confirm(`ต้องการลบเมนู "${menu.name}" ใช่หรือไม่?`);
    if (!confirmed) return;

    try {
      await menuManagementApi.deleteMenu(menu.id);
      await loadMenus();
      window.dispatchEvent(new Event('menuUpdated'));
    } catch (error: any) {
      const message = error?.message || 'ลบเมนูไม่สำเร็จ';
      alert(message);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const moduleId = Number(formData.module_id);
    const orderNum = Number(formData.order_num);
    const parentId = formData.parent_id === '' ? null : Number(formData.parent_id);
    const code = formData.code.trim();
    const name = formData.name.trim();

    if (!Number.isInteger(moduleId) || moduleId <= 0) {
      setFormError('กรุณาเลือก Module ให้ถูกต้อง');
      return;
    }
    if (!modules.some((m) => m.id === moduleId)) {
      setFormError('Module ที่เลือกไม่มีในระบบ');
      return;
    }
    if (!code) {
      setFormError('กรุณาระบุรหัสเมนู');
      return;
    }
    if (!name) {
      setFormError('กรุณาระบุชื่อเมนู');
      return;
    }
    if (!Number.isFinite(orderNum)) {
      setFormError('กรุณาระบุลำดับเมนูให้ถูกต้อง');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      if (editingMenu) {
        await menuManagementApi.updateMenu(editingMenu.id, {
          ac_module_id: moduleId,
          ac_menu_code: code,
          ac_menu_name: name,
          ac_parent_menu_id: parentId,
          ac_sort_order: orderNum,
        });
      } else {
        await menuManagementApi.createMenu({
          ac_module_id: moduleId,
          ac_menu_code: code,
          ac_menu_name: name,
          ac_parent_menu_id: parentId,
          ac_sort_order: orderNum,
        });
      }

      await loadMenus();
      window.dispatchEvent(new Event('menuUpdated'));
      closeModal();
    } catch (error: any) {
      setFormError(error?.message || 'บันทึกเมนูไม่สำเร็จ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 text-slate-950">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">เมนูทั้งหมด</p>
            <p className="text-xl font-bold text-slate-800">{menus.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">เมนูหลัก</p>
            <p className="text-xl font-bold text-slate-800">{parentMenus.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-500">เมนูย่อย</p>
            <p className="text-xl font-bold text-slate-800">{subMenuCount}</p>
          </div>
        </div>

        <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 ring-1 ring-slate-200">
            <TbList className="text-slate-700" size={24} />
          </div>
          <div>
            <PageTitle className="text-xl font-semibold tracking-tight sm:text-2xl text-slate-900">จัดการเมนู</PageTitle>
            <p className="text-sm text-slate-600">เพิ่ม แก้ไข และลบเมนูในระบบ</p>
          </div>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-2 text-primary-text transition-colors hover:bg-primary-600"
        >
          <TbPlus size={20} />
          เพิ่มเมนู
        </button>
      </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <TbSearch
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาเมนู (ชื่อ / รหัส / path)"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              title="ล้างการค้นหา"
            >
              <TbX size={18} />
            </button>
          )}
        </div>
        {normalizedSearch && (
          <p className="mt-1.5 text-xs text-slate-500">
            พบ {parentMenus.length} เมนูหลักที่ตรงกับ “{searchTerm}”
          </p>
        )}
      </div>

      {/* Grouped Menu List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      ) : menus.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <TbList className="text-slate-500" size={22} />
          </div>
          <p className="font-medium text-slate-700">ไม่พบข้อมูลเมนู</p>
          <p className="mt-1 text-sm text-slate-500">ลองรีโหลดข้อมูลใหม่อีกครั้ง</p>
          <button
            onClick={loadMenus}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-slate-700 hover:bg-slate-50"
          >
            <TbReload size={16} /> รีโหลด
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {parentMenus.map((parentMenu) => {
            const ParentIcon = getIconComponent(parentMenu.icon);
            const subMenus = getSubMenus(parentMenu.id);
            const isExpanded = expandedSections.has(parentMenu.id);

            return (
              <div key={parentMenu.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {/* Parent Menu Header */}
                <div className="border-b border-slate-200 bg-slate-50">
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Toggle Button */}
                      <button
                        onClick={() => toggleSection(parentMenu.id)}
                        className="p-1 hover:bg-gray-100 transition-colors"
                      >
                        {isExpanded ? (
                          <TbChevronDown size={20} className="text-slate-600" />
                        ) : (
                          <TbChevronRight size={20} className="text-slate-600" />
                        )}
                      </button>

                      {/* Icon & Name */}
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-slate-100 p-2">
                          <ParentIcon size={24} className="text-slate-700" />
                        </div>
                        <div>
                          <SectionTitle as="h3" className="text-lg font-bold text-slate-800">{parentMenu.name}</SectionTitle>
                          <p className="text-xs text-slate-500">
                            {parentMenu.code} | ลำดับ {parentMenu.order_num} | {subMenus.length} เมนูย่อย
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex items-center gap-2 ml-auto">
                        <span className="inline-flex rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700">
                          หลัก
                        </span>
                        {parentMenu.show_in_navbar && (
                          <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                            Sidebar
                          </span>
                        )}
                        {parentMenu.is_active && (
                          <span className="inline-flex rounded-full bg-primary-100 px-2 py-1 text-xs font-medium text-primary-700">
                            Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => openCreateSubMenuModal(parentMenu)}
                        className="flex items-center gap-1 rounded-lg bg-primary-500 px-3 py-1.5 text-xs text-primary-text transition-colors hover:bg-primary-600"
                        title="เพิ่มเมนูย่อย"
                      >
                        <TbPlus size={16} />
                        เมนูย่อย
                      </button>
                      <button
                        onClick={() => openEditModal(parentMenu)}
                        className="p-2 text-slate-700 transition-colors hover:bg-slate-100"
                        title="แก้ไข"
                      >
                        <TbPencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(parentMenu)}
                        className="p-2 text-primary-700 transition-colors hover:bg-primary-50"
                        title="ลบ"
                      >
                        <TbTrash size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sub Menus */}
                {isExpanded && subMenus.length > 0 && (
                  <div className="divide-y divide-slate-100">
                    {subMenus.map((subMenu, idx) => {
                      const SubIcon = getIconComponent(subMenu.icon);
                      return (
                        <div
                          key={subMenu.id}
                          className="flex items-center justify-between p-4 pl-16 transition-colors hover:bg-slate-50"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            {/* Sub Menu Info */}
                            <div className="flex items-center gap-3">
                              <div className="w-8 text-center text-xs text-slate-400">
                                {idx + 1}
                              </div>
                              <SubIcon size={20} className="text-primary-500" />
                              <div>
                                <SectionTitle as="h4" className="text-sm font-semibold text-slate-800">
                                  {subMenu.name}
                                </SectionTitle>
                                <p className="text-xs text-slate-500">
                                  {subMenu.code} | {subMenu.path}
                                </p>
                              </div>
                            </div>

                            {/* Sub Menu Badges */}
                            <div className="flex items-center gap-2 ml-auto">
                              <span className="inline-flex rounded-full bg-slate-200 px-2 py-1 text-xs font-medium text-slate-700">
                                ย่อย
                              </span>
                              {subMenu.show_in_navbar && (
                                <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                                  Sidebar
                                </span>
                              )}
                              {subMenu.is_active ? (
                                <span className="inline-flex rounded-full bg-primary-100 px-2 py-1 text-xs font-medium text-primary-700">
                                  Active
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                                  Inactive
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Sub Menu Actions */}
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => openEditModal(subMenu)}
                              className="p-2 text-slate-700 transition-colors hover:bg-slate-100"
                              title="แก้ไข"
                            >
                              <TbPencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(subMenu)}
                              className="p-2 text-primary-700 transition-colors hover:bg-primary-50"
                              title="ลบ"
                            >
                              <TbTrash size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* No Sub Menus */}
                {isExpanded && subMenus.length === 0 && (
                  <div className="p-6 text-center text-sm text-slate-500">
                    ไม่มีเมนูย่อย
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            <form onSubmit={handleSubmit}>
              <div className="border-b border-slate-200 px-5 py-4">
                <SectionTitle className="text-lg font-semibold text-slate-800">
                  {editingMenu ? 'แก้ไขเมนู' : 'เพิ่มเมนู'}
                </SectionTitle>
              </div>

              <div className="space-y-4 p-5">
                {formError && (
                  <div className="rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-sm text-primary-700">
                    {formError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                  <div className="flex gap-2">
                    <select
                      required
                      value={formData.module_id}
                      onChange={(e) => setFormData((prev) => ({ ...prev, module_id: e.target.value }))}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      disabled={formData.parent_id !== ''}
                    >
                      <option value="">เลือก Module</option>
                      {modules.map((module) => (
                        <option key={module.id} value={module.id}>
                          {module.name} ({module.code})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={openCreateModuleModal}
                      className="px-3 py-2 bg-primary-100 text-primary-700 hover:bg-primary-200 rounded-md text-sm font-medium transition-colors"
                      title="สร้าง Module ใหม่"
                    >
                      <TbPlus size={18} />
                    </button>
                  </div>
                  {formData.parent_id !== '' && (
                    <p className="text-xs text-gray-500 mt-1">เมนูย่อยจะใช้ Module เดียวกับเมนูแม่อัตโนมัติ</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">รหัสเมนู</label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData((prev) => ({ ...prev, code: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="ACC_SAMPLE_MENU"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อเมนู</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="Sample Menu"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">เมนูแม่</label>
                    <select
                      value={formData.parent_id}
                      onChange={(e) => {
                        const nextParentId = e.target.value;
                        const parentMenu = nextParentId === ''
                          ? null
                          : parentMenus.find((menu) => String(menu.id) === nextParentId) || null;

                        setFormData((prev) => ({
                          ...prev,
                          parent_id: nextParentId,
                          module_id:
                            parentMenu && parentMenu.module_id
                              ? String(parentMenu.module_id)
                              : prev.module_id,
                        }));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">ไม่มี (เมนูหลัก)</option>
                      {parentMenus
                        .filter((m) => !editingMenu || m.id !== editingMenu.id)
                        .map((menu) => (
                          <option key={menu.id} value={menu.id}>
                            {menu.name} ({menu.code})
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ลำดับ</label>
                    <input
                      type="number"
                      required
                      value={formData.order_num}
                      onChange={(e) => setFormData((prev) => ({ ...prev, order_num: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-md bg-primary-500 px-4 py-2 text-primary-text hover:bg-primary-600 disabled:opacity-50"
                >
                  {submitting ? 'กำลังบันทึก...' : editingMenu ? 'บันทึก' : 'สร้างเมนู'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Module Modal */}
      {showModuleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-4">
              <SectionTitle className="text-lg font-semibold text-slate-900">สร้าง Module ใหม่</SectionTitle>
              <button
                type="button"
                onClick={closeModuleModal}
                className="p-1 text-slate-500 hover:text-slate-700"
              >
                <TbX size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateModule} className="space-y-4 p-5">
              {moduleFormError && (
                <div className="rounded-md border border-primary-200 bg-primary-50 px-3 py-2 text-sm text-primary-700">
                  {moduleFormError}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">รหัส Module</label>
                <input
                  type="text"
                  required
                  value={moduleFormData.code}
                  onChange={(e) => setModuleFormData((prev) => ({ ...prev, code: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="ADMIN"
                  disabled={moduleSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อ Module</label>
                <input
                  type="text"
                  required
                  value={moduleFormData.name}
                  onChange={(e) => setModuleFormData((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Administration"
                  disabled={moduleSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ลำดับ</label>
                <input
                  type="number"
                  value={moduleFormData.sort_order}
                  onChange={(e) => setModuleFormData((prev) => ({ ...prev, sort_order: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={moduleSubmitting}
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={closeModuleModal}
                  disabled={moduleSubmitting}
                  className="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={moduleSubmitting}
                  className="rounded-md bg-primary-500 px-4 py-2 text-primary-text hover:bg-primary-600 disabled:opacity-50"
                >
                  {moduleSubmitting ? 'กำลังสร้าง...' : 'สร้าง Module'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default MenuManagement;
