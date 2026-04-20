import { useState, useEffect } from 'react';
import { TbPlus, TbPencil, TbTrash, TbList } from 'react-icons/tb';
import { menuManagementApi } from '../services/menuManagementApi';
import { IconPicker } from './IconPicker';
import { getIconComponent } from '../../../utils/iconMapper';
import type { Menu, CreateMenuRequest } from '../types';

const MenuManagement = () => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | null>(null);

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

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
        </div>
      ) : (
        <div className="bg-white border border-gray-200">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ลำดับ</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">รหัส</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ชื่อเมนู</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Icon</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">ระดับ</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Sidebar</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">เมนูแม่</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">สถานะ</th>
                <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {menus.map((menu) => {
                const IconComponent = getIconComponent(menu.icon);
                return (
                  <tr key={menu.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-700">{menu.order_num}</td>
                    <td className="px-4 py-3 text-sm font-mono text-gray-600">{menu.code}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{menu.name}</td>
                    <td className="px-4 py-3 text-center">
                      <IconComponent size={22} className="text-orange-500 inline-block" />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium ${
                          menu.menu_level === 1
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {menu.menu_level === 1 ? 'หลัก' : 'ย่อย'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium ${
                          menu.show_in_sidebar
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {menu.show_in_sidebar ? '✓' : '✕'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {menu.parent_id
                        ? menus.find((m) => m.id === menu.parent_id)?.name || '-'
                        : '-'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium ${
                          menu.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {menu.is_active ? '✓' : '✕'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleEdit(menu)}
                          className="p-2 text-blue-600 hover:bg-blue-50 transition-colors"
                          title="แก้ไข"
                        >
                          <TbPencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(menu)}
                          className="p-2 text-red-600 hover:bg-red-50 transition-colors"
                          title="ลบ"
                        >
                          <TbTrash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {menus.length === 0 && (
            <div className="py-12 text-center text-gray-500">
              ไม่มีข้อมูลเมนู
            </div>
          )}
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
