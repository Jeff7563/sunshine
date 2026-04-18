import { useState, useEffect } from 'react';
import { TbPlus, TbPencil, TbTrash, TbList } from 'react-icons/tb';
import { menuManagementApi } from '../services/menuManagementApi';
import { ICON_OPTIONS } from '../constants';
import { getIconComponent } from '../../../utils/iconMapper';
import type { Menu, CreateMenuRequest } from '../types';
import Swal from 'sweetalert2';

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
    description: '',
  });

  // โหลดเมนูทั้งหมด
  const loadMenus = async () => {
    try {
      setLoading(true);
      console.log('🔍 Loading menus...');
      const data = await menuManagementApi.getAllMenus();
      console.log('📦 Menus received:', data);
      setMenus(data.sort((a, b) => a.order_num - b.order_num));
    } catch (error: any) {
      console.error('❌ Error loading menus:', error);
      Swal.fire('ข้อผิดพลาด', error.message || 'ไม่สามารถโหลดข้อมูลได้', 'error');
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
        Swal.fire('สำเร็จ', 'แก้ไขเมนูเรียบร้อย', 'success');
      } else {
        // เพิ่มใหม่
        await menuManagementApi.createMenu(formData);
        Swal.fire('สำเร็จ', 'เพิ่มเมนูเรียบร้อย', 'success');
      }
      setShowModal(false);
      loadMenus();
      // แจ้ง Sidebar ให้ reload เมนู
      window.dispatchEvent(new Event('menuUpdated'));
    } catch (error: any) {
      Swal.fire('ข้อผิดพลาด', error.message || 'ไม่สามารถบันทึกได้', 'error');
    }
  };

  // ลบเมนู
  const handleDelete = async (menu: Menu) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: `ต้องการลบเมนู "${menu.name}" ใช่หรือไม่?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f97316',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ลบ',
      cancelButtonText: 'ยกเลิก',
    });

    if (result.isConfirmed) {
      try {
        await menuManagementApi.deleteMenu(menu.id);
        Swal.fire('สำเร็จ', 'ลบเมนูเรียบร้อย', 'success');
        loadMenus();
        // แจ้ง Sidebar ให้ reload เมนู
        window.dispatchEvent(new Event('menuUpdated'));
      } catch (error: any) {
        Swal.fire('ข้อผิดพลาด', error.message || 'ไม่สามารถลบได้', 'error');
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
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Path</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Icon</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">เมนูแม่</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">สถานะ</th>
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
                    <td className="px-4 py-3 text-sm font-mono text-gray-600">{menu.path}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <IconComponent size={20} className="text-orange-500" />
                        <span className="text-xs text-gray-500">{menu.icon}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {menu.parent_id
                        ? menus.find((m) => m.id === menu.parent_id)?.name || '-'
                        : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium ${
                          menu.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {menu.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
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
                    <select
                      required
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.icon} {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Parent */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      เมนูแม่
                    </label>
                    <select
                      value={formData.parent_id || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          parent_id: e.target.value ? Number(e.target.value) : null,
                        })
                      }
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
