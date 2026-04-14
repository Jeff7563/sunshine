'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, Shield, Database } from 'lucide-react';
import { API_ENDPOINTS } from '@/lib/config/api';

interface Menu {
  id: number;
  code: string;
  name: string;
  path: string;
  icon: string;
  is_active: boolean;
}

interface UserMenu {
  menu_id: number;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
  can_export: boolean;
  can_print: boolean;
  can_approve: boolean;
  is_active: boolean;
}

export default function PermissionsPage() {
  const router = useRouter();
  const [menus, setMenus] = useState<Menu[]>([]);
  const [users, setUsers] = useState<string[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [newUsername, setNewUsername] = useState<string>('');
  const [permissions, setPermissions] = useState<Map<number, UserMenu>>(new Map());
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMenus();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      fetchUserPermissions(selectedUser);
    }
  }, [selectedUser]);

  const getAuthHeaders = (withJson = false) => {
    const token = localStorage.getItem('token');
    return {
      Authorization: `Bearer ${token}`,
      ...(withJson ? { 'Content-Type': 'application/json' } : {}),
    };
  };

  const handleUnauthorized = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-change'));
    router.push('/login');
  };

  const fetchMenus = async () => {
    try {
      setError('');
      const response = await fetch(API_ENDPOINTS.PERMISSIONS_MENUS, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'โหลดเมนูไม่สำเร็จ');
        return;
      }

      setMenus(data.menus || []);
    } catch (error) {
      console.error('Failed to fetch menus:', error);
      setError('โหลดเมนูไม่สำเร็จ');
    }
  };

  const fetchUsers = async () => {
    try {
      setError('');
      const response = await fetch(API_ENDPOINTS.PERMISSIONS_USERS, {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'โหลดรายชื่อผู้ใช้ไม่สำเร็จ');
        return;
      }

      setUsers(data.users || []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError('โหลดรายชื่อผู้ใช้ไม่สำเร็จ');
    }
  };

  const fetchUserPermissions = async (username: string) => {
    setLoading(true);
    try {
      setError('');
      const response = await fetch(API_ENDPOINTS.PERMISSIONS_USER(username), {
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'โหลดสิทธิ์ผู้ใช้ไม่สำเร็จ');
        return;
      }

      const permMap = new Map<number, UserMenu>();
      (data.permissions || []).forEach((perm: UserMenu) => {
        if (perm.menu_id) {
          permMap.set(perm.menu_id, {
            menu_id: perm.menu_id,
            can_view: perm.can_view || false,
            can_create: perm.can_create || false,
            can_update: perm.can_update || false,
            can_delete: perm.can_delete || false,
            can_export: perm.can_export || false,
            can_print: perm.can_print || false,
            can_approve: perm.can_approve || false,
            is_active: perm.is_active ?? true,
          });
        }
      });
      setPermissions(permMap);
    } catch (error) {
      console.error('Failed to fetch user permissions:', error);
      setError('โหลดสิทธิ์ผู้ใช้ไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionChange = (menuId: number, field: keyof UserMenu, value: boolean) => {
    const newPermissions = new Map(permissions);
    const existing = newPermissions.get(menuId) || {
      menu_id: menuId,
      can_view: false,
      can_create: false,
      can_update: false,
      can_delete: false,
      can_export: false,
      can_print: false,
      can_approve: false,
      is_active: true,
    };
    newPermissions.set(menuId, { ...existing, [field]: value });
    setPermissions(newPermissions);
  };

  const handleSave = async () => {
    if (!selectedUser) {
      alert('กรุณาเลือกผู้ใช้');
      return;
    }

    setLoading(true);
    try {
      const permissionsArray = Array.from(permissions.values());

      const response = await fetch(API_ENDPOINTS.PERMISSIONS_SAVE, {
        method: 'POST',
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          username: selectedUser,
          permissions: permissionsArray,
        }),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        alert('✅ บันทึกสิทธิ์สำเร็จ');
        fetchUsers();
      } else {
        alert(`❌ ${data.error || 'บันทึกไม่สำเร็จ'}`);
      }
    } catch (error) {
      console.error('Failed to save permissions:', error);
      alert('❌ เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    if (!confirm('ต้องการ Seed เมนูเริ่มต้น + ให้สิทธิ์เต็มให้คุณ?')) return;

    setSeeding(true);
    try {
      const response = await fetch('/api/menus/seed', {
        method: 'POST',
        headers: getAuthHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (response.ok) {
        alert('✅ Seed สำเร็จ! กรุณา refresh หน้าเพื่อโหลดเมนู');
        fetchMenus();
        fetchUsers();
      } else {
        alert('❌ Seed ล้มเหลว');
      }
    } catch (error) {
      console.error('Failed to seed:', error);
      alert('❌ เกิดข้อผิดพลาด');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddNewUser = () => {
    if (!newUsername.trim()) {
      alert('กรุณากรอก username');
      return;
    }
    setSelectedUser(newUsername.trim());
    setNewUsername('');
    setPermissions(new Map());
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="flex items-center space-x-3 text-3xl font-bold text-gray-900">
            <Shield className="h-8 w-8" />
            <span>จัดการสิทธิ์ผู้ใช้</span>
          </h1>
          <p className="mt-2 text-gray-500">
            กำหนดสิทธิ์การเข้าถึงเมนูและการทำงานต่างๆ ให้แต่ละผู้ใช้
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {menus.length === 0 && (
          <div className="mb-6 rounded-lg border border-yellow-200 bg-yellow-50 p-6">
            <h3 className="mb-2 font-bold text-yellow-900">⚠️ ยังไม่มีเมนูในระบบ</h3>
            <p className="mb-4 text-yellow-800">
              กด Seed เพื่อสร้างเมนูเริ่มต้น 8 เมนู + กำหนดสิทธิ์เต็มให้คุณ
            </p>
            <button
              onClick={handleSeedData}
              disabled={seeding}
              className="flex items-center space-x-2 bg-yellow-600 px-6 py-3 text-white hover:bg-yellow-700 disabled:bg-gray-400"
            >
              <Database size={20} />
              <span>{seeding ? 'กำลัง Seed...' : 'Seed เมนูเริ่มต้น'}</span>
            </button>
          </div>
        )}

        <div className="mb-6 rounded-lg bg-white p-6 shadow">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                เลือกผู้ใช้ที่มีอยู่
              </label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
              >
                <option value="">-- เลือกผู้ใช้ --</option>
                {users.map((user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                หรือเพิ่มผู้ใช้ใหม่ (username)
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddNewUser()}
                  placeholder="67165, admin, user01"
                  className="flex-1 rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <button
                  onClick={handleAddNewUser}
                  className="bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                >
                  <Users size={20} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {selectedUser && (
          <>
            <div className="mb-4 flex items-center justify-between rounded-lg bg-white p-4 shadow">
              <h2 className="text-xl font-semibold">
                สิทธิ์ของ: <span className="text-blue-600">{selectedUser}</span>
              </h2>
              <button
                onClick={handleSave}
                disabled={loading}
                className="bg-black px-6 py-2 text-white hover:bg-gray-800 disabled:bg-gray-400"
              >
                {loading ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>

            <div className="overflow-hidden rounded-lg bg-white shadow">
              {loading && menus.length === 0 ? (
                <div className="p-8 text-center text-gray-500">กำลังโหลด...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="sticky left-0 z-10 bg-gray-50 px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                          เมนู
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          ดู<br />(View)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          สร้าง<br />(Create)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          แก้ไข<br />(Update)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          ลบ<br />(Delete)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          ส่งออก<br />(Export)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          พิมพ์<br />(Print)
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-medium uppercase text-gray-500">
                          อนุมัติ<br />(Approve)
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {menus.map((menu) => {
                        const perm = permissions.get(menu.id) || {
                          menu_id: menu.id,
                          can_view: false,
                          can_create: false,
                          can_update: false,
                          can_delete: false,
                          can_export: false,
                          can_print: false,
                          can_approve: false,
                          is_active: true,
                        };

                        return (
                          <tr key={menu.id} className="hover:bg-gray-50">
                            <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-6 py-4 text-sm font-medium text-gray-900">
                              <div className="flex flex-col">
                                <span className="font-semibold">{menu.name}</span>
                                <span className="font-mono text-xs text-gray-500">{menu.code}</span>
                              </div>
                            </td>
                            {['can_view', 'can_create', 'can_update', 'can_delete', 'can_export', 'can_print', 'can_approve'].map((field) => (
                              <td key={field} className="px-4 py-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={perm[field as keyof UserMenu] as boolean}
                                  onChange={(e) =>
                                    handlePermissionChange(menu.id, field as keyof UserMenu, e.target.checked)
                                  }
                                  className="h-5 w-5 cursor-pointer text-black focus:ring-black"
                                />
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-6">
          <h3 className="mb-2 font-bold text-blue-900">📝 วิธีใช้งาน</h3>
          <ol className="list-inside list-decimal space-y-1 text-sm text-blue-800">
            <li>ถ้ายังไม่มีเมนู ให้กด "Seed เมนูเริ่มต้น"</li>
            <li>เลือกผู้ใช้จากรายการ หรือพิมพ์ username ใหม่</li>
            <li>ติ๊กสิทธิ์ที่ต้องการในแต่ละเมนู</li>
            <li>กด "บันทึก" เพื่ออัปเดตสิทธิ์</li>
            <li>ผู้ใช้ refresh หน้าเว็บแล้วจะเห็นเมนูใหม่ทันที</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
