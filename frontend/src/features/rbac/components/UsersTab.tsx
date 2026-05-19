'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { toast } from 'sonner';

interface UsersTabProps {
  users: any[];
  roles: any[];
  selectedUser: any | null;
  setSelectedUser: (user: any | null) => void;
  handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
  actions?: any[];
  resources?: any[];
  api?: {
    get: (url: string) => Promise<any>;
    post: (url: string, body?: any) => Promise<any>;
  };
}

interface UserPermissionMatrixModalProps {
  user: any;
  actions: any[];
  resources: any[];
  api?: {
    get: (url: string) => Promise<any>;
    post: (url: string, body?: any) => Promise<any>;
  };
  onClose: () => void;
}

function UserPermissionMatrixModal({
  user,
  actions,
  resources,
  api,
  onClose,
}: UserPermissionMatrixModalProps) {
  const [userPermissions, setUserPermissions] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyGrantedRows, setOnlyGrantedRows] = useState(false);

  const canUseApi = !!api;
  const safeActions = Array.isArray(actions) ? actions : [];
  const safeResources = Array.isArray(resources) ? resources : [];

  const filteredResources = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    const searched = safeResources.filter((r) => {
      const name = String(r?.resource_name ?? '').toLowerCase();
      const code = String(r?.resource_code ?? '').toLowerCase();
      return !keyword || name.includes(keyword) || code.includes(keyword);
    });

    if (!onlyGrantedRows) {
      return searched;
    }

    return searched.filter((r) => {
      return safeActions.some((a) => !!userPermissions[`${r.resource_id}_${a.action_id}`]);
    });
  }, [safeResources, safeActions, searchTerm, onlyGrantedRows, userPermissions]);

  const fetchUserPermissions = async () => {
    if (!canUseApi) {
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(`/api/rbac/user-permissions/${user.user_id}`);
      const perms = Array.isArray(res?.data?.data) ? res.data.data : [];
      const map: Record<string, boolean> = {};
      perms.forEach((p: any) => {
        map[`${p.resource_id}_${p.action_id}`] = !!p.is_active;
      });
      setUserPermissions(map);
    } catch {
      setUserPermissions({});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUserPermissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.user_id, canUseApi]);

  const handleToggle = (resourceId: number, actionId: number) => {
    const key = `${resourceId}_${actionId}`;
    setUserPermissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isActionAllSelected = (actionId: number) => {
    if (filteredResources.length === 0) {
      return false;
    }
    return filteredResources.every((r) => !!userPermissions[`${r.resource_id}_${actionId}`]);
  };

  const handleToggleActionColumn = (actionId: number) => {
    const shouldSelectAll = !isActionAllSelected(actionId);
    setUserPermissions((prev) => {
      const next = { ...prev };
      filteredResources.forEach((r) => {
        next[`${r.resource_id}_${actionId}`] = shouldSelectAll;
      });
      return next;
    });
  };

  const handleSave = async () => {
    if (!canUseApi) {
      toast.warning('ยังไม่พบ API instance สำหรับบันทึกสิทธิ์');
      onClose();
      return;
    }
    setSaving(true);
    const permissions = Object.entries(userPermissions).map(([key, is_active]) => {
      const [resource_id, action_id] = key.split('_').map(Number);
      return { user_id: user.user_id, resource_id, action_id, is_active };
    });
    try {
      await api.post('/api/rbac/user-permissions/bulk', { permissions });
      toast.success('บันทึกสิทธิ์รายบุคคลสำเร็จ');
      onClose();
    } catch {
      toast.error('บันทึกสิทธิ์ไม่สำเร็จ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-zinc-950/50 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-screen h-screen bg-white flex flex-col"
      >
        <div className="shrink-0 border-b border-zinc-200 px-5 md:px-8 py-4 flex items-center justify-between bg-zinc-50">
          <div>
            <h3 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">
              กำหนดสิทธิ์รายบุคคล: @{user.username}
            </h3>
            <p className="text-[11px] text-zinc-500 mt-1">
              ปรับแต่ง permission ราย user แบบ resource/action โดยตรง
            </p>
            <p className="text-[11px] text-zinc-500 mt-1">
              แผนก: {user.department || user.department_key || (user.dep_id != null ? `DEP ${user.dep_id}` : '-')}
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-900 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 p-4 md:p-6 xl:p-8 overflow-auto">
          {!canUseApi && (
            <div className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              API ยังไม่พร้อมใช้งานในแท็บนี้
            </div>
          )}

          {loading ? (
            <div className="text-xs text-zinc-500">กำลังโหลดสิทธิ์ผู้ใช้งาน...</div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div className="text-[11px] text-zinc-500">
                  แสดง {filteredResources.length} จาก {safeResources.length} resources
                </div>
                <div className="flex w-full md:w-auto items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-[11px] text-zinc-600 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={onlyGrantedRows}
                      onChange={(e) => setOnlyGrantedRows(e.target.checked)}
                      className="w-3.5 h-3.5 border-zinc-300"
                    />
                    แสดงเฉพาะแถวที่มีสิทธิ์
                  </label>
                  <input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="ค้นหา resource_name หรือ resource_code"
                    className="w-full md:w-[380px] border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:border-zinc-800"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    disabled={!searchTerm}
                    className="px-2.5 py-2 border border-zinc-300 text-[11px] uppercase tracking-wider text-zinc-600 hover:text-zinc-900 hover:border-zinc-500 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    ล้าง
                  </button>
                </div>
              </div>

              <div className="overflow-auto border border-zinc-200 rounded-xl bg-white">
              <table className="w-full min-w-[960px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-widest bg-zinc-50 sticky top-0">
                    <th className="py-3 px-4 min-w-[260px]">Resource</th>
                    {safeActions.map((a) => (
                      <th key={a.action_id} className="py-3 px-2 text-center min-w-[88px] font-mono">
                        <div className="flex flex-col items-center gap-1">
                          <span>{a.action_code}</span>
                          <button
                            type="button"
                            onClick={() => handleToggleActionColumn(Number(a.action_id))}
                            className={`px-1.5 py-0.5 border text-[9px] uppercase tracking-wide ${
                              isActionAllSelected(Number(a.action_id))
                                ? 'bg-zinc-950 text-white border-zinc-950'
                                : 'bg-white text-zinc-500 border-zinc-300 hover:border-zinc-500'
                            }`}
                          >
                            ทั้งคอลัมน์
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {filteredResources.map((r) => (
                    <tr key={r.resource_id} className="hover:bg-zinc-50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2" style={{ paddingLeft: `${Number(r.level ?? 0) * 14}px` }}>
                          <span className="font-semibold text-zinc-900">{r.resource_name}</span>
                          <span className="text-[9px] bg-zinc-100 text-zinc-500 px-1.5 py-0.5 font-mono">
                            {r.resource_code}
                          </span>
                        </div>
                      </td>
                      {safeActions.map((a) => {
                        const key = `${r.resource_id}_${a.action_id}`;
                        const active = !!userPermissions[key];
                        return (
                          <td key={a.action_id} className="py-2.5 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggle(Number(r.resource_id), Number(a.action_id))}
                              className={`w-8 h-8 border transition-all ${
                                active
                                  ? 'bg-zinc-950 border-zinc-950 text-white'
                                  : 'bg-white border-zinc-300 text-zinc-400 hover:border-zinc-500'
                              }`}
                              aria-label={`toggle-${r.resource_id}-${a.action_id}`}
                            >
                              {active ? '✓' : ''}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  {filteredResources.length === 0 && (
                    <tr>
                      <td colSpan={safeActions.length + 1} className="py-10 text-center text-xs text-zinc-500">
                        ไม่พบ resource ที่ตรงกับคำค้นหา
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-zinc-200 px-5 md:px-8 py-4 bg-white flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 text-xs font-medium uppercase tracking-wider transition-all"
          >
            ปิด
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 bg-zinc-950 hover:bg-zinc-900 disabled:opacity-60 text-white text-xs font-medium uppercase tracking-wider shadow transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'กำลังบันทึก...' : 'บันทึกสิทธิ์รายบุคคล'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

export default function UsersTab({
  users,
  roles,
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  actions = [],
  resources = [],
  api,
}: UsersTabProps) {
  const [permUser, setPermUser] = useState<any | null>(null);
  const safeUsers = Array.isArray(users) ? users : [];
  const safeRoles = Array.isArray(roles) ? roles : [];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-3">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">จัดการข้อมูลผู้ใช้งานและกลุ่มบทบาท</h2>
        <p className="text-xs text-zinc-500 mt-1">ผู้ใช้จะได้รับสิทธิ์เฉพาะกลุ่ม (Role-based) เท่านั้น ไม่มีการเขียนสิทธิ์แบบ Custom ทับรายบุคคล</p>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-widest bg-zinc-50">
              <th className="py-2.5 px-3 w-[18%]">Username</th>
              <th className="py-2.5 px-3 w-[22%]">ชื่อผู้ใช้งาน</th>
              <th className="py-2.5 px-3 w-[12%]">แผนก</th>
              <th className="py-2.5 px-3 w-[28%]">Roles กลุ่มสิทธิ์</th>
              <th className="py-2.5 px-3 text-right w-[20%]">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-xs">
            {safeUsers.map((u) => {
              const userRoles = Array.isArray(u?.roles) ? u.roles : [];
              return (
              <tr key={u.user_id} className="hover:bg-zinc-50 transition-colors">
                <td className="py-3 px-3 font-mono font-medium text-zinc-950 whitespace-nowrap">@{u.username}</td>
                <td className="py-3 px-3 text-zinc-600 font-semibold whitespace-nowrap">{u.first_name} {u.last_name}</td>
                <td className="py-3 px-3 text-zinc-500 whitespace-nowrap">
                  <span className="inline-flex items-center px-1.5 py-0.5 bg-zinc-100 text-zinc-700 font-mono text-[9px] uppercase tracking-wide">
                    {u.department || u.department_key || (u.dep_id != null ? `DEP ${u.dep_id}` : '-')}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex flex-wrap gap-1.5">
                    {userRoles.length === 0 ? (
                      <span className="text-[9px] bg-zinc-100 text-zinc-450 px-2 py-0.5 font-medium uppercase whitespace-nowrap">ไม่มีกลุ่มสิทธิ์</span>
                    ) : (
                      userRoles.map((rCode: string) => (
                        <span key={rCode} className="text-[9px] bg-zinc-950 text-white font-medium px-1.5 py-0.5 font-mono uppercase tracking-wide whitespace-nowrap">{rCode}</span>
                      ))
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => setPermUser(u)}
                      className="text-[10px] font-medium uppercase tracking-wider border border-zinc-300 hover:border-zinc-700 hover:text-zinc-950 px-2.5 py-1.5 transition-all whitespace-nowrap"
                    >
                      กำหนดสิทธิ์รายบุคคล
                    </button>
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="text-[10px] font-medium uppercase tracking-wider border border-zinc-950 hover:bg-zinc-950 hover:text-white px-2.5 py-1.5 transition-all whitespace-nowrap"
                    >
                      กำหนดบทบาท
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit User Roles Overlay Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-xs p-4">
          <motion.div 
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white border border-zinc-950 w-full max-w-sm overflow-hidden shadow-xl"
          >
            <div className="p-4 border-b border-zinc-200 flex justify-between items-center bg-zinc-50">
              <h3 className="font-semibold text-xs tracking-wider uppercase">สิทธิ์บทบาท: @{selectedUser.username}</h3>
              <button onClick={() => setSelectedUser(null)} className="text-zinc-500 hover:text-zinc-950"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <p className="text-[10px] text-zinc-500 uppercase font-medium tracking-wider">เลือกกลุ่มบทบาทที่ต้องการผูกมัด:</p>
              
              <div className="flex flex-col gap-2">
                {safeRoles.map((r) => {
                  const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                  const isAssigned = selectedRoles.includes(r.role_code);
                  return (
                    <label
                      key={r.role_id}
                      className={`flex items-center gap-3 px-3.5 py-3 border cursor-pointer transition-all ${
                        isAssigned 
                          ? 'bg-zinc-950 border-zinc-950 text-white' 
                          : 'bg-white border-zinc-200 text-zinc-660 hover:bg-zinc-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isAssigned}
                        onChange={(e) => {
                          const updatedCodes = e.target.checked
                            ? [...selectedRoles, r.role_code]
                            : selectedRoles.filter((c: string) => c !== r.role_code);
                          setSelectedUser({ ...selectedUser, roles: updatedCodes });
                        }}
                        className="rounded-none border-zinc-300 text-zinc-950 focus:ring-0 w-4 h-4 bg-white"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-semibold font-mono tracking-wider">{r.role_code}</p>
                        <p className={`text-[9px] mt-0.5 ${isAssigned ? 'text-zinc-400' : 'text-zinc-500'}`}>{r.role_name}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="flex gap-2 justify-end mt-4">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 text-xs font-medium uppercase tracking-wider transition-all"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                    handleSaveUserRoles(selectedUser.user_id, selectedRoles);
                  }}
                  className="px-4 py-2 bg-zinc-950 hover:bg-zinc-900 text-white text-xs font-medium uppercase tracking-wider shadow transition-all flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  บันทึกสิทธิ์
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {permUser && (
        <UserPermissionMatrixModal
          user={permUser}
          actions={actions}
          resources={resources}
          api={api}
          onClose={() => setPermUser(null)}
        />
      )}
    </motion.div>
  );
}
