import { useState, useEffect } from 'react';
import { TbPlus, TbPencil, TbTrash, TbList, TbChevronDown, TbChevronRight } from 'react-icons/tb';
import { menuManagementApi } from '../services/menuManagementApi';
import { IconPicker } from './IconPicker';
import { getIconComponent } from '../../../utils/iconMapper';
import type { Menu, CreateMenuRequest } from '../types';

const MenuManagement = () => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());

  // Form state
  const [formData, setFormData] = useState<CreateMenuRequest>({
    code: '',
    name: '',
    path: '',
    icon: 'TbLayoutDashboard',
    parent_id: null,
    order_num: 1,
    menu_level: 1,
    show_in_sidebar: true,
    description: '',
  });

  // โหลดเมนูทั้งหมด
  const loadMenus = async () => {
    try {
      setLoading(true);
      const data = await menuManagementApi.getAllMenus();
      console.log('📋 All Menus from API:', data);
      console.table(data.map(m => ({
        id: m.id,
        name: m.name,
        code: m.code,
        menu_level: m.menu_level,
        show_in_sidebar: m.show_in_sidebar,
        is_active: m.is_active,
        parent_id: m.parent_id,
      })));
      setMenus(data.sort((a, b) => a.order_num - b.order_num));
    } catch (error: any) {
      // Silent error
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

  // เปิด Modal สำหรับเพิ่มเมนูใหม่
  const handleAdd = () => {
    setEditingMenu(null);
    setFormData({
      code: '',
      name: '',
      path: '',
      icon: 'TbLayoutDashboard',
      parent_id: null,
      order_num: menus.length + 1,
      menu_level: 1,
      show_in_sidebar: true,
      description: '',
    });
    setShowModal(true);
  };

  // เปิด Modal สำหรับแก้ไขเมนู
  const handleEdit = (menu: Menu) => {
    setEditingMenu(menu);
    setFormData({
      code: menu.code,
      name: menu.name,
      path: menu.path,
      icon: menu.icon,
      parent_id: menu.parent_id,
      order_num: menu.order_num,
      menu_level: menu.menu_level,
      show_in_sidebar: menu.show_in_sidebar,
      description: menu.description || '',
    });
    setShowModal(true);
  };

  // บันทึกเมนู (เพิ่มหรือแก้ไข)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingMenu) {
        // แก้ไข
        await menuManagementApi.updateMenu(editingMenu.id, {
          ...formData,
          is_active: true,
        });
      } else {
        // เพิ่มใหม่
        await menuManagementApi.createMenu({
          ...formData,
          is_active: true,
        });
      }
      setShowModal(false);
      loadMenus();
      // แจ้ง Sidebar ให้ reload เมนู
      window.dispatchEvent(new Event('menuUpdated'));
    } catch (error: any) {
      // Silent error
    }
  };

  // ลบเมนู
  const handleDelete = async (menu: Menu) => {
    const confirmed = window.confirm(`ต้องการลบเมนู "${menu.name}" ใช่หรือไม่?`);

    if (confirmed) {
      try {
        await menuManagementApi.deleteMenu(menu.id);
        loadMenus();
        // แจ้ง Sidebar ให้ reload เมนู
        window.dispatchEvent(new Event('menuUpdated'));
      } catch (error: any) {
        // Silent error
      }
    }
  };

  const parentMenus = menus.filter((m) => m.parent_id === null);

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

  // Get sub menus
  const getSubMenus = (parentId: number) => {
    return menus.filter((m) => m.parent_id === parentId).sort((a, b) => a.order_num - b.order_num);
  };

  // เพิ่มเมนูย่อยภายใต้เมนูหลัก
  const handleAddSubMenu = (parentMenu: Menu) => {
    setEditingMenu(null);
    setFormData({
      code: '',
      name: '',
      path: '',
      icon: 'TbLayoutDashboard',
      parent_id: parentMenu.id,
      order_num: menus.length + 1,
      menu_level: 2,
      show_in_sidebar: true,
      description: '',
    });
    setShowModal(true);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-orange-500 p-3">
            <TbList className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">จัดการเมนู</h1>
            <p className="text-sm text-gray-500">เพิ่ม แก้ไข และลบเมนูในระบบ</p>
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
        >
          <TbPlus size={20} />
          เพิ่มเมนู
        </button>
      </div>

      {/* Grouped Menu List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        </div>
      ) : menus.length === 0 ? (
        <div className="bg-white border border-gray-200 py-12 text-center text-gray-500">
          ไม่มีข้อมูลเมนู
        </div>
      ) : (
        <div className="space-y-4">
          {parentMenus.map((parentMenu) => {
            const ParentIcon = getIconComponent(parentMenu.icon);
            const subMenus = getSubMenus(parentMenu.id);
            const isExpanded = expandedSections.has(parentMenu.id);

            return (
              <div key={parentMenu.id} className="bg-white border border-gray-200">
                {/* Parent Menu Header */}
                <div className="bg-gradient-to-r from-orange-50 to-white border-b border-gray-200">
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Toggle Button */}
                      <button
                        onClick={() => toggleSection(parentMenu.id)}
                        className="p-1 hover:bg-orange-100 transition-colors"
                      >
                        {isExpanded ? (
                          <TbChevronDown size={20} className="text-gray-600" />
                        ) : (
                          <TbChevronRight size={20} className="text-gray-600" />
                        )}
                      </button>

                      {/* Icon & Name */}
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-500 bg-opacity-10">
                          <ParentIcon size={24} className="text-orange-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-gray-800">{parentMenu.name}</h3>
                          <p className="text-xs text-gray-500">
                            {parentMenu.code} • ลำดับ {parentMenu.order_num} • {subMenus.length} เมนูย่อย
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex items-center gap-2 ml-auto">
                        <span className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700">
                          หลัก
                        </span>
                        {parentMenu.show_in_sidebar && (
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
                            Sidebar
                          </span>
                        )}
                        {parentMenu.is_active && (
                          <span className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
                            Active
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => handleAddSubMenu(parentMenu)}
                        className="flex items-center gap-1 px-3 py-1.5 text-xs bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                        title="เพิ่มเมนูย่อย"
                      >
                        <TbPlus size={16} />
                        เมนูย่อย
                      </button>
                      <button
                        onClick={() => handleEdit(parentMenu)}
                        className="p-2 text-blue-600 hover:bg-blue-50 transition-colors"
                        title="แก้ไข"
                      >
                        <TbPencil size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(parentMenu)}
                        className="p-2 text-red-600 hover:bg-red-50 transition-colors"
                        title="ลบ"
                      >
                        <TbTrash size={18} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sub Menus */}
                {isExpanded && subMenus.length > 0 && (
                  <div className="divide-y divide-gray-100">
                    {subMenus.map((subMenu, idx) => {
                      const SubIcon = getIconComponent(subMenu.icon);
                      return (
                        <div
                          key={subMenu.id}
                          className="flex items-center justify-between p-4 pl-16 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            {/* Sub Menu Info */}
                            <div className="flex items-center gap-3">
                              <div className="w-8 text-center text-xs text-gray-400">
                                {idx + 1}
                              </div>
                              <SubIcon size={20} className="text-orange-500" />
                              <div>
                                <h4 className="text-sm font-semibold text-gray-800">
                                  {subMenu.name}
                                </h4>
                                <p className="text-xs text-gray-500">
                                  {subMenu.code} • {subMenu.path}
                                </p>
                              </div>
                            </div>

                            {/* Sub Menu Badges */}
                            <div className="flex items-center gap-2 ml-auto">
                              <span className="inline-flex px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700">
                                ย่อย
                              </span>
                              {subMenu.show_in_sidebar && (
                                <span className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
                                  Sidebar
                                </span>
                              )}
                              {subMenu.is_active ? (
                                <span className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-700">
                                  ✓
                                </span>
                              ) : (
                                <span className="inline-flex px-2 py-1 text-xs font-medium bg-red-100 text-red-700">
                                  ✕
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Sub Menu Actions */}
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handleEdit(subMenu)}
                              className="p-2 text-blue-600 hover:bg-blue-50 transition-colors"
                              title="แก้ไข"
                            >
                              <TbPencil size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(subMenu)}
                              className="p-2 text-red-600 hover:bg-red-50 transition-colors"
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
                  <div className="p-6 text-center text-gray-400 text-sm">
                    ไม่มีเมนูย่อย
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              {/* Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-800">
                  {editingMenu ? 'แก้ไขเมนู' : 'เพิ่มเมนูใหม่'}
                </h2>
              </div>

              {/* Body */}
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      รหัสเมนู <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="dashboard"
                    />
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ชื่อเมนู <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="Dashboard"
                    />
                  </div>

                  {/* Path */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Path <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.path}
                      onChange={(e) => setFormData({ ...formData, path: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="/dashboard"
                    />
                  </div>

                  {/* Icon */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Icon <span className="text-red-500">*</span>
                    </label>
                    <IconPicker
                      value={formData.icon}
                      onChange={(icon) => setFormData({ ...formData, icon })}
                    />
                  </div>

                  {/* Parent */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      เมนูแม่
                    </label>
                    <select
                      value={formData.parent_id || ''}
                      onChange={(e) => {
                        const parentId = e.target.value ? Number(e.target.value) : null;
                        setFormData({
                          ...formData,
                          parent_id: parentId,
                          menu_level: parentId ? 2 : 1,
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      <option value="">-- ไม่มี (เมนูหลัก) --</option>
                      {parentMenus.map((menu) => (
                        <option key={menu.id} value={menu.id}>
                          {menu.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Menu Level */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ระดับเมนู <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.menu_level || 1}
                      onChange={(e) =>
                        setFormData({ ...formData, menu_level: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                      disabled={formData.parent_id !== null}
                    >
                      <option value={1}>หลัก (Level 1)</option>
                      <option value={2}>ย่อย (Level 2)</option>
                    </select>
                    {formData.parent_id && (
                      <p className="text-xs text-gray-500 mt-1">
                        * ถูกตั้งค่าเป็น "ย่อย" อัตโนมัติเมื่อเลือกเมนูแม่
                      </p>
                    )}
                  </div>

                  {/* Order */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ลำดับ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.order_num}
                      onChange={(e) =>
                        setFormData({ ...formData, order_num: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  {/* Show in Sidebar */}
                  <div className="flex items-center gap-2 pt-7">
                    <input
                      type="checkbox"
                      id="show_in_sidebar"
                      checked={formData.show_in_sidebar || false}
                      onChange={(e) =>
                        setFormData({ ...formData, show_in_sidebar: e.target.checked })
                      }
                      className="w-4 h-4 text-orange-500 border-gray-300 focus:ring-orange-500"
                    />
                    <label htmlFor="show_in_sidebar" className="text-sm font-medium text-gray-700">
                      แสดงใน Sidebar
                    </label>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    คำอธิบาย
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    rows={3}
                    placeholder="คำอธิบายเกี่ยวกับเมนูนี้"
                  />
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                >
                  {editingMenu ? 'บันทึก' : 'เพิ่มเมนู'}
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
