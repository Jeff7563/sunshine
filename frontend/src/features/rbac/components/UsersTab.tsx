import { SectionTitle } from '@/components';
'use client';

import { useMemo, useState } from 'react';
import { Save, X } from 'lucide-react';

interface UsersTabProps {
  users: any[];
  roles: any[];
  companies?: any[];
  rolePermissions?: any[];
  selectedUser: any | null;
  setSelectedUser: (user: any | null) => void;
  handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
  handleSaveUserCompanies?: (userId: number, companyIds: number[]) => void;
  actions?: any[];
  modules?: any[];
  resources?: any[];
}

import UserPermissionMatrixModal from './UserPermissionMatrixModal';

export default function UsersTab({
  users,
  roles,
  companies = [],
  rolePermissions = [],
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  handleSaveUserCompanies,
  actions = [],
  modules = [],
  resources = [],
}: UsersTabProps) {
  const [permUser, setPermUser] = useState<any | null>(null);
  const [companyUser, setCompanyUser] = useState<any | null>(null);
  const safeUsers = Array.isArray(users) ? users : [];
  const safeRoles = Array.isArray(roles) ? roles : [];
  const safeRolePermissions = Array.isArray(rolePermissions) ? rolePermissions : [];
  const sortedRoles = useMemo(
    () => [...safeRoles].sort((a: any, b: any) => Number(a?.role_id ?? 0) - Number(b?.role_id ?? 0)),
    [safeRoles]
  );
  const pillClass = 'inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] shadow-sm';

  const rolePermissionCountByCode = useMemo(() => {
    const counts = new Map<string, number>();
    safeRoles.forEach((role) => {
      const roleCode = String(role?.role_code ?? '').trim();
      if (!roleCode) {
        return;
      }
      counts.set(roleCode, 0);
    });

    safeRolePermissions.forEach((permission: any) => {
      const roleId = Number(permission?.role_id);
      const roleCode = safeRoles.find((role) => Number(role?.role_id) === roleId)?.role_code;
      if (!roleCode) {
        return;
      }
      counts.set(String(roleCode), (counts.get(String(roleCode)) ?? 0) + 1);
    });

    return counts;
  }, [safeRolePermissions, safeRoles]);

  return (
    <div className="flex-1 flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionTitle className="text-sm font-semibold tracking-[0.18em] uppercase text-zinc-950">จัดการข้อมูลผู้ใช้งานและกลุ่มบทบาท</SectionTitle>
          <p className="mt-1 text-xs text-zinc-500">ผู้ใช้จะได้รับสิทธิ์เฉพาะกลุ่ม (Role-based) เท่านั้น ไม่มีการเขียนสิทธิ์แบบ Custom ทับรายบุคคล</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
            Users {safeUsers.length}
          </span>
          <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>
            Roles {safeRoles.length}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 text-[10px] text-zinc-400 font-medium uppercase tracking-[0.18em] bg-slate-50">
              <th className="py-2.5 px-3 w-[18%]">Username</th>
              <th className="py-2.5 px-3 w-[22%]">ชื่อผู้ใช้งาน</th>
              <th className="py-2.5 px-3 w-[12%]">แผนก</th>
              <th className="py-2.5 px-3 w-[10%]">สาขา</th>
              <th className="py-2.5 px-3 w-[24%]">Roles กลุ่มสิทธิ์</th>
              <th className="py-2.5 px-3 text-right w-[14%]">การจัดการ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-xs">
            {safeUsers.map((u) => {
              const userRoles = Array.isArray(u?.roles) ? u.roles : [];
              return (
              <tr key={u.user_id} className="transition-colors">
                <td className="py-3 px-3 font-mono font-medium text-zinc-950 whitespace-nowrap">@{u.username}</td>
                <td className="py-3 px-3 text-zinc-600 font-semibold whitespace-nowrap">{u.first_name} {u.last_name}</td>
                <td className="py-3 px-3 text-zinc-500 whitespace-nowrap">
                  <span className={`${pillClass} border-slate-200 bg-slate-100 text-slate-700`}>
                    {u.department || u.department_key || (u.dep_id != null ? `DEP ${u.dep_id}` : '-')}
                  </span>
                </td>
                <td className="py-3 px-3 text-zinc-500 whitespace-nowrap">
                  <span className={`${pillClass} border-primary-500 bg-primary-500 text-white`}>
                    {u.branch || u.branch_name || (u.branch_id != null ? `BR ${u.branch_id}` : '-')}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <div className="flex flex-wrap gap-1.5">
                    {userRoles.length === 0 ? (
                      <span className={`${pillClass} border-zinc-200 bg-zinc-100 text-zinc-500`}>ไม่มีกลุ่มสิทธิ์</span>
                    ) : (
                      userRoles.map((rCode: string) => (
                        <span key={rCode} className={`${pillClass} border-primary-500 bg-primary-500 text-white font-mono`}>{rCode}</span>
                      ))
                    )}
                  </div>
                </td>
                <td className="py-3 px-3 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => setPermUser(u)}
                      className="text-[10px] font-medium uppercase tracking-[0.16em] border border-zinc-200 rounded-full bg-white px-3 py-1.5 transition-all whitespace-nowrap"
                    >
                      กำหนดสิทธิ์รายบุคคล
                    </button>
                    <button
                      onClick={() => setCompanyUser(u)}
                      className="text-[10px] font-medium uppercase tracking-[0.16em] border border-zinc-200 rounded-full bg-white px-3 py-1.5 transition-all whitespace-nowrap"
                    >
                      กำหนดบริษัท
                    </button>
                    <button
                      onClick={() => setSelectedUser(u)}
                      className="text-[10px] font-medium uppercase tracking-[0.16em] border border-primary-500 bg-primary-500 text-white rounded-full px-3 py-1.5 transition-all whitespace-nowrap shadow-sm"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/72 backdrop-blur-sm p-4">
          <div
            className="bg-white border border-zinc-200 rounded-[1.5rem] w-full max-w-4xl overflow-hidden shadow-[0_18px_50px_rgba(24,24,27,0.14)]"
          >
            <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div>
                <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.12em] uppercase text-zinc-950">สิทธิ์บทบาท: @{selectedUser.username}</SectionTitle>
                <p className="mt-0.5 text-[10px] text-zinc-500 uppercase tracking-[0.14em]">ปรับกลุ่มสิทธิ์แบบรวดเร็ว</p>
              </div>
              <button onClick={() => setSelectedUser(null)} className="text-zinc-500"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] text-zinc-500 uppercase font-medium tracking-[0.14em]">เลือกกลุ่มบทบาทที่ต้องการผูกมัด:</p>
                <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
                  {Array.isArray(selectedUser?.roles) ? selectedUser.roles.length : 0} assigned
                </span>
              </div>
              
              <div className="grid grid-flow-col grid-rows-4 auto-cols-[minmax(240px,1fr)] gap-1.5 max-h-[52vh] overflow-auto pr-1">
                {sortedRoles.map((r) => {
                  const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                  const isAssigned = selectedRoles.includes(r.role_code);
                  const permissionCount = rolePermissionCountByCode.get(String(r.role_code)) ?? 0;
                  return (
                    <div
                      key={r.role_id}
                      className={`flex items-center gap-3 px-3 py-2.5 border rounded-xl bg-white ${
                        isAssigned ? 'border-zinc-400 ring-1 ring-zinc-200 text-zinc-700' : 'border-zinc-200 text-zinc-660'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const updatedCodes = isAssigned
                            ? selectedRoles.filter((c: string) => c !== r.role_code)
                            : [...selectedRoles, r.role_code];
                          setSelectedUser({ ...selectedUser, roles: updatedCodes });
                        }}
                        className={`w-4 h-4 rounded-md border ${isAssigned ? 'border-primary-500 bg-primary-500' : 'border-zinc-300 bg-white'}`}
                        aria-label={`toggle-role-${r.role_id}`}
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-semibold font-mono tracking-[0.14em] uppercase">{r.role_code}</p>
                          <span className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${isAssigned ? 'border-zinc-300 bg-zinc-100 text-zinc-700' : 'border-zinc-200 bg-zinc-100 text-zinc-500'}`}>
                            {isAssigned ? 'assigned' : 'available'}
                          </span>
                          <span className={`inline-flex items-center rounded-full border px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.12em] ${isAssigned ? 'border-zinc-300 bg-zinc-100 text-zinc-700' : 'border-zinc-200 bg-zinc-100 text-zinc-500'}`}>
                            {permissionCount} perms
                          </span>
                        </div>
                        <p className="text-[9px] mt-0.5 text-zinc-500">{r.role_name}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-2 justify-end mt-2">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 border border-zinc-200 text-xs font-medium uppercase tracking-[0.16em] transition-all rounded-full"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    const selectedRoles = Array.isArray(selectedUser?.roles) ? selectedUser.roles : [];
                    handleSaveUserRoles(selectedUser.user_id, selectedRoles);
                  }}
                  className="px-4 py-2 bg-primary-500 text-white rounded-full text-xs font-medium uppercase tracking-[0.16em] shadow transition-all flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  บันทึกสิทธิ์
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {permUser && (
        <UserPermissionMatrixModal
          user={permUser}
          actions={actions}
          modules={modules}
          resources={resources}
          onClose={() => setPermUser(null)}
        />
      )}

      {/* Edit User Companies Overlay Modal */}
      {companyUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/72 backdrop-blur-sm p-4">
          <div className="bg-white border border-zinc-200 rounded-[1.5rem] w-full max-w-4xl overflow-hidden shadow-[0_18px_50px_rgba(24,24,27,0.14)]">
            <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <div>
                <SectionTitle as="h3" className="font-semibold text-xs tracking-[0.12em] uppercase text-zinc-950">กำหนดบริษัท: @{companyUser.username}</SectionTitle>
                <p className="mt-0.5 text-[10px] text-zinc-500 uppercase tracking-[0.14em]">ผู้ใช้งาน 1 คน สามารถสังกัดได้หลายบริษัท</p>
              </div>
              <button onClick={() => setCompanyUser(null)} className="text-zinc-500"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-3.5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] text-zinc-500 uppercase font-medium tracking-[0.14em]">เลือกบริษัทที่ต้องการผูกมัด:</p>
                <span className={`${pillClass} border-slate-200 bg-white text-slate-700`}>
                  {Array.isArray(companyUser?.company_ids) ? companyUser.company_ids.length : 0} assigned
                </span>
              </div>
              
              <div className="grid grid-flow-col grid-rows-6 auto-cols-[minmax(240px,1fr)] gap-1.5 max-h-[52vh] overflow-auto pr-1">
                {companies.map((c) => {
                  const selectedCompanies = Array.isArray(companyUser?.company_ids) ? companyUser.company_ids : [];
                  const cId = c.OgSetupCompanyId || c.company_id || c.id;
                  const cName = c.OgCompanyName || c.company_name || c.name || `บริษัท ${cId}`;
                  const isAssigned = selectedCompanies.includes(cId);
                  return (
                    <div
                      key={cId}
                      className={`flex items-center gap-3 px-3 py-2.5 border rounded-xl bg-white ${
                        isAssigned ? 'border-primary-400 ring-1 ring-primary-100 text-primary-700' : 'border-zinc-200 text-zinc-600'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const updatedIds = isAssigned
                            ? selectedCompanies.filter((cid: number) => cid !== cId)
                            : [...selectedCompanies, cId];
                          setCompanyUser({ ...companyUser, company_ids: updatedIds });
                        }}
                        className={`w-4 h-4 rounded-md border flex items-center justify-center ${isAssigned ? 'border-primary-500 bg-primary-500' : 'border-zinc-300 bg-white'}`}
                        aria-label={`toggle-company-${cId}`}
                      >
                        {isAssigned && <span className="w-2 h-2 bg-white rounded-sm" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="text-xs font-semibold tracking-tight truncate">{cName}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {companies.length === 0 && (
                  <div className="col-span-full text-center py-6 text-xs text-zinc-500">
                    ไม่พบข้อมูลบริษัท (หรือยังไม่ได้ดึงข้อมูล)
                  </div>
                )}
              </div>

              <div className="flex gap-2 justify-end mt-2">
                <button
                  onClick={() => setCompanyUser(null)}
                  className="px-4 py-2 border border-zinc-200 text-xs font-medium uppercase tracking-[0.16em] transition-all rounded-full hover:bg-zinc-50"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    const selectedCompanies = Array.isArray(companyUser?.company_ids) ? companyUser.company_ids : [];
                    if (handleSaveUserCompanies) {
                      handleSaveUserCompanies(companyUser.user_id, selectedCompanies);
                      setCompanyUser(null);
                    }
                  }}
                  className="px-4 py-2 bg-primary-500 text-white rounded-full text-xs font-medium uppercase tracking-[0.16em] shadow transition-all hover:bg-primary-600 flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  บันทึกบริษัท
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
