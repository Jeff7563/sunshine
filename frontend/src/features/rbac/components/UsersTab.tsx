'use client';

import { useMemo, useRef, useState } from 'react';
import { Save, Settings2, Search, User as UserIcon, Shield, Building2, Copy, X, ChevronRight } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Drawer } from 'vaul';
import { auditLogger } from '@/utils/audit/auditLogger';
import UserPermissionMatrixModal from './UserPermissionMatrixModal';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';

interface UsersTabProps {
  users: any[];
  roles: any[];
  companies?: any[];
  branchesList?: any[];
  selectedUser: any | null;
  setSelectedUser: (user: any | null) => void;
  handleSaveUserRoles: (userId: number, roleCodes: string[], companyOsId?: number) => void;
  reloadUsersForCompany?: (companyOsId: number) => void;
  handleSaveUserCompanies?: (userId: number, companyIds: number[]) => void;
  handleSaveUserBranches?: (userId: number, branchIds: number[]) => void;
  handleToggleUserStatus?: (userId: number, isActive: boolean) => void;
  matrixData?: any;
  initialSearch?: string;
}

export default function UsersTab({
  users,
  roles,
  companies = [],
  branchesList = [],
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  reloadUsersForCompany,
  handleSaveUserCompanies,
  handleSaveUserBranches,
  handleToggleUserStatus,
  matrixData,
  initialSearch = '',
}: UsersTabProps) {
  const [editedRoles, setEditedRoles] = useState<string[]>([]);
  const [editedCompanies, setEditedCompanies] = useState<number[]>([]);
  const [editedBranches, setEditedBranches] = useState<number[]>([]);
  const [showUserPermissionsModal, setShowUserPermissionsModal] = useState(false);
  const permModalUserRef = useRef<any>(null);
  const copyModalUserRef = useRef<any>(null);
  const [searchTerm, setSearchTerm] = useState(initialSearch);

  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | ''>('');
  const [applyingTemplate, setApplyingTemplate] = useState(false);

  const [copyFromUserId, setCopyFromUserId] = useState<number | ''>('');
  const [copyingUser, setCopyingUser] = useState(false);
  const [showCopyModal, setShowCopyModal] = useState(false);
  const [copyMode, setCopyMode] = useState<'template' | 'user'>('template');
  const [copyUserSearch, setCopyUserSearch] = useState('');
  const [previewPerms, setPreviewPerms] = useState<any[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  // สิทธิ์ผูกกับบริษัท — ต้องรู้ว่ากำลังกำหนดให้บริษัทไหน ไม่งั้นติ๊กไปก็ไม่รู้ว่ามีผลที่ไหน
  const [roleCompanyId, setRoleCompanyId] = useState<number | null>(null);

  useMemo(() => {
    if (selectedUser) {
      setEditedRoles(Array.isArray(selectedUser.roles) ? selectedUser.roles : []);
      const userCompanies = Array.isArray(selectedUser.company_os_ids) ? selectedUser.company_os_ids : [];
      setEditedCompanies(userCompanies);
      setRoleCompanyId((prev) => (prev && userCompanies.includes(prev) ? prev : (userCompanies[0] ?? null)));
      setEditedBranches(Array.isArray(selectedUser.branch_ids) ? selectedUser.branch_ids : []);
    } else {
      setEditedRoles([]);
      setEditedCompanies([]);
      setEditedBranches([]);
    }
  }, [selectedUser]);

  useMemo(() => {
    rbacAPI.listTemplates().then(setTemplates).catch(console.error);
  }, []);

  const loadPreview = async () => {
    setPreviewPerms([]);
    if (copyMode === 'template' && selectedTemplateId) {
      setPreviewLoading(true);
      try { setPreviewPerms(await rbacAPI.getTemplatePermissions(Number(selectedTemplateId))); }
      catch { toast.error('โหลด preview ไม่ได้'); }
      finally { setPreviewLoading(false); }
    } else if (copyMode === 'user' && copyFromUserId) {
      setPreviewLoading(true);
      try { setPreviewPerms(await rbacAPI.getUserPermissions(Number(copyFromUserId))); }
      catch { toast.error('โหลด preview ไม่ได้'); }
      finally { setPreviewLoading(false); }
    }
  };

  const handleCopyFromUser = async () => {
    const targetUser = selectedUser ?? copyModalUserRef.current;
    if (!copyFromUserId || !targetUser) return;
    if (Number(copyFromUserId) === Number(targetUser.user_id)) {
      toast.error('ไม่สามารถ copy สิทธิ์จากตัวเองได้');
      return;
    }
    setCopyingUser(true);
    try {
      const perms = await rbacAPI.getUserPermissions(Number(copyFromUserId));
      if (!perms || perms.length === 0) {
        toast.info('User ต้นทางยังไม่มีสิทธิ์รายบุคคลใดๆ');
        return;
      }
      const payload = perms.map((p: any) => ({
        user_id: targetUser.user_id,
        resource_id: p.resource_id,
        action_id: p.action_id,
        is_active: p.is_active,
      }));
      await rbacAPI.saveUserPermissionsBulk({ permissions: payload });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_USER', String(targetUser.user_id), `Copy สิทธิ์จาก User ID: ${copyFromUserId} ไปให้ ${targetUser.username} (${payload.length} รายการ)`, []);
      toast.success('Copy สิทธิ์จาก User สำเร็จ!');
    } catch {
      toast.error('ไม่สามารถ copy สิทธิ์จาก User ได้');
    } finally {
      setCopyingUser(false);
    }
  };

  const handleApplyTemplate = async () => {
    const targetUser = selectedUser ?? copyModalUserRef.current;
    if (!selectedTemplateId || !targetUser) return;
    setApplyingTemplate(true);
    try {
      const perms = await rbacAPI.getTemplatePermissions(Number(selectedTemplateId));
      if (!perms || perms.length === 0) {
        toast.info('Template นี้ยังไม่มีการตั้งค่าสิทธิ์ใดๆ');
        return;
      }
      
      const payload = perms.map((p: any) => ({
        user_id: targetUser.user_id,
        resource_id: p.resource_id,
        action_id: p.action_id,
        is_active: p.is_active
      }));

      await rbacAPI.saveUserPermissionsBulk({ permissions: payload });
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_USER', String(targetUser.user_id), `Copy สิทธิ์จาก Template ID: ${selectedTemplateId} ไปให้ ${targetUser.username} (${payload.length} รายการ)`, []);
      toast.success('ดึงสิทธิ์จาก Template มาใส่พนักงานสำเร็จ!');
    } catch (err: any) {
      toast.error('ไม่สามารถดึงสิทธิ์จาก Template ได้');
    } finally {
      setApplyingTemplate(false);
    }
  };

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    const lowerSearch = searchTerm.toLowerCase();
    return users.filter((u) => 
      u.username?.toLowerCase().includes(lowerSearch) ||
      u.first_name?.toLowerCase().includes(lowerSearch) ||
      u.last_name?.toLowerCase().includes(lowerSearch) ||
      u.department_key?.toLowerCase().includes(lowerSearch) ||
      u.branch_name?.toLowerCase().includes(lowerSearch)
    );
  }, [users, searchTerm]);

  const handleSaveAll = () => {
    if (!selectedUser) return;
    handleSaveUserRoles(selectedUser.user_id, editedRoles, roleCompanyId ?? undefined);
    if (handleSaveUserCompanies) handleSaveUserCompanies(selectedUser.user_id, editedCompanies);
    if (handleSaveUserBranches) handleSaveUserBranches(selectedUser.user_id, editedBranches);
    void auditLogger.logAction('UPDATE', 'SETUP_RBAC_USER', String(selectedUser.user_id), `บันทึก Roles/Companies/Branches ของ ${selectedUser.username}`, []);
  };

  const DetailPanel = ({ onClose }: { onClose?: () => void }) => (
    <div className="flex flex-col gap-4">
      {/* Profile Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {onClose && (
            <button onClick={onClose} className="p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
          <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center text-base font-bold shrink-0">
            {selectedUser!.username.substring(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-800 truncate">{selectedUser!.first_name} {selectedUser!.last_name}</h2>
              <span className={`w-2 h-2 rounded-full shrink-0 ${selectedUser!.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            </div>
            <p className="text-[10px] text-slate-400 truncate">@{selectedUser!.username} • {selectedUser!.department_key || '-'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {matrixData && (
            <button onClick={() => {
              permModalUserRef.current = selectedUser; // เก็บ user ก่อนปิด sheet
              setSelectedUser(null); // ปิด sheet (vaul คืน pointer-events)
              setTimeout(() => setShowUserPermissionsModal(true), 100);
            }}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
              <Settings2 className="w-3.5 h-3.5" /> สิทธิ์รายบุคคล
            </button>
          )}
          <button onClick={() => {
            copyModalUserRef.current = selectedUser;
            setSelectedUser(null);
            setTimeout(() => { setShowCopyModal(true); setPreviewPerms([]); setCopyUserSearch(''); setCopyFromUserId(''); setSelectedTemplateId(''); }, 100);
          }}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1.5">
            <Copy className="w-3.5 h-3.5" /> Copy สิทธิ์
          </button>
          <button onClick={handleSaveAll}
            className="px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5">
            <Save className="w-3.5 h-3.5" /> บันทึก
          </button>
        </div>
      </div>

      {/* Roles & Companies */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 mb-3"><Shield className="w-3.5 h-3.5 text-slate-400" /> Assigned Roles</h3>

          {/* สิทธิ์แยกตามบริษัท — เลือกบริษัทที่จะกำหนดสิทธิ์ได้จากหน้านี้ ไม่ต้องออกไปสลับบริษัท */}
          <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-2.5">
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-amber-700">
              กำหนดสิทธิ์สำหรับบริษัท
            </label>
            <select
              value={roleCompanyId ?? ''}
              onChange={(e) => {
                const id = e.target.value === '' ? null : Number(e.target.value);
                setRoleCompanyId(id);
                // สิทธิ์คนละบริษัทคนละชุด — ต้องโหลดของบริษัทที่เลือกมาแสดง
                if (id && reloadUsersForCompany) reloadUsersForCompany(id);
              }}
              className="w-full rounded-lg border border-amber-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-amber-400 focus:outline-none"
            >
              {editedCompanies.length === 0 && <option value="">— ผู้ใช้ยังไม่สังกัดบริษัทใด —</option>}
              {companies
                .filter((c: any) => editedCompanies.includes(c.OgMainCompanyId || c.company_os_id || c.id))
                .map((c: any) => {
                  const cId = c.OgMainCompanyId || c.company_os_id || c.id;
                  return (
                    <option key={cId} value={cId}>
                      {c.OgCompanyName || c.company_name || c.name || `บริษัท ${cId}`}
                    </option>
                  );
                })}
            </select>
            <p className="mt-1 text-[10px] leading-relaxed text-amber-700">
              ติ๊ก role ด้านล่างแล้วกดบันทึก จะมีผลกับบริษัทนี้เท่านั้น สิทธิ์ในบริษัทอื่นของผู้ใช้คนนี้ไม่ถูกแตะ
            </p>
          </div>
          <div className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1">
            {roles.map((r: any) => {
              const hasRole = editedRoles.includes(r.role_code);
              return (
                <label key={r.role_code} className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all select-none ${hasRole ? 'bg-primary-50 border border-primary-200' : 'border border-transparent hover:bg-slate-50'}`}>
                  <span className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${hasRole ? 'bg-primary-500 border-primary-500' : 'border-slate-300 bg-white'}`}>
                    {hasRole && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" /></svg>}
                  </span>
                  <input type="checkbox" checked={hasRole} onChange={(e) => { if (e.target.checked) setEditedRoles([...editedRoles, r.role_code]); else setEditedRoles(editedRoles.filter(c => c !== r.role_code)); }} className="sr-only" />
                  <span className={`text-xs font-mono ${hasRole ? 'font-bold text-primary-700' : 'text-slate-600'}`}>{r.role_code}</span>
                  {r.role_name && <span className="text-[10px] text-slate-400 truncate">{r.role_name}</span>}
                </label>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 mb-3"><Building2 className="w-3.5 h-3.5 text-slate-400" /> Assigned Companies</h3>
          <div className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1">
            {companies.map((c: any) => {
              const cId = c.OgMainCompanyId || c.company_os_id || c.id;
              const cName = c.OgCompanyName || c.company_name || c.name || `บริษัท ${cId}`;
              const hasCompany = editedCompanies.includes(cId);
              return (
                <label key={cId} className={`flex items-center gap-3 px-3 py-2 rounded-xl cursor-pointer transition-all select-none ${hasCompany ? 'bg-primary-50 border border-primary-200' : 'border border-transparent hover:bg-slate-50'}`}>
                  <span className={`flex-shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${hasCompany ? 'bg-primary-500 border-primary-500' : 'border-slate-300 bg-white'}`}>
                    {hasCompany && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" /></svg>}
                  </span>
                  <input type="checkbox" checked={hasCompany} onChange={(e) => { if (e.target.checked) setEditedCompanies([...editedCompanies, cId]); else setEditedCompanies(editedCompanies.filter(id => id !== cId)); }} className="sr-only" />
                  <span className={`text-xs ${hasCompany ? 'font-semibold text-primary-700' : 'text-slate-600'}`}>{cName}</span>
                </label>
              );
            })}
            {companies.length === 0 && <p className="text-xs text-slate-400 py-4 text-center">ไม่มีบริษัท</p>}
          </div>
        </div>
      </div>

      {/* Branches */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 mb-3"><Building2 className="w-3.5 h-3.5 text-slate-400" /> Assigned Branches</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 max-h-48 overflow-y-auto pr-1">
          {branchesList.map((b: any) => {
            const bId = b.branch_id; const bName = b.branch_name; const hasBranch = editedBranches.includes(bId);
            return (
              <label key={bId} className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer transition-all select-none ${hasBranch ? 'bg-primary-50 border border-primary-200' : 'border border-transparent hover:bg-slate-50'}`}>
                <span className={`flex-shrink-0 w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${hasBranch ? 'bg-primary-500 border-primary-500' : 'border-slate-300 bg-white'}`}>
                  {hasBranch && <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 12 12" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M2 6l3 3 5-5" /></svg>}
                </span>
                <input type="checkbox" checked={hasBranch} onChange={(e) => { if (e.target.checked) setEditedBranches([...editedBranches, bId]); else setEditedBranches(editedBranches.filter(id => id !== bId)); }} className="sr-only" />
                <span className={`text-xs truncate ${hasBranch ? 'font-semibold text-primary-700' : 'text-slate-600'}`}>{bName}</span>
              </label>
            );
          })}
          {branchesList.length === 0 && <p className="text-xs text-slate-400 py-4 text-center col-span-full">ไม่มีสาขา</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col gap-4 pb-10">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-800">User Management</h2>
        <p className="text-xs text-slate-500 mt-0.5">จัดการสิทธิ์และการเข้าถึงของผู้ใช้งาน</p>
      </div>

      {/* ── Desktop layout ─────────────────────────────── */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          <div className="sticky top-4 flex flex-col gap-4">
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm"
              />
            </div>

            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-semibold text-slate-500">Users Directory</h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{filteredUsers.length} Found</span>
            </div>
            
            <div className="flex flex-col gap-1.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1 custom-scrollbar">
              {filteredUsers.map((u: any) => {
                const isSelected = selectedUser?.user_id === u.user_id;
                return (
                  <div
                    key={u.user_id}
                    onClick={() => setSelectedUser(u)}
                    className={`group flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all border-2 ${
                      isSelected 
                      ? 'border-primary-500 bg-white' 
                      : 'border-transparent bg-white hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <div className="flex-1 flex items-center gap-3 text-left min-w-0">
                      <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                        isSelected 
                        ? 'bg-primary-100 text-primary-700' 
                        : 'bg-slate-100 text-slate-600'
                      }`}>
                        {u.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold truncate transition-colors ${
                          isSelected ? 'text-primary-800' : 'text-slate-700'
                        }`}>{u.username}</p>
                        <p className={`text-[10px] mt-0.5 truncate transition-colors ${
                          isSelected ? 'text-primary-600' : 'text-slate-500'
                        }`}>
                          {u.department_key || 'No Dept'} • {u.branch_name || 'No Branch'}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 flex items-center ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (handleToggleUserStatus) {
                            handleToggleUserStatus(u.user_id, !u.is_active);
                          }
                        }}
                        className={`relative inline-flex h-4 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus:outline-none ${
                          u.is_active ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <span className={`inline-block h-3 w-3 transform rounded-full transition-all bg-white ${
                          u.is_active ? 'translate-x-1.5' : '-translate-x-1.5'
                        }`} />
                      </button>
                    </div>
                  </div>
                );
              })}
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-sm text-slate-500">
                  No users found
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User Details & Permissions (Right Column) */}
        <div className="lg:col-span-8 xl:col-span-9 flex flex-col h-full">
          {selectedUser ? <DetailPanel /> : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border border-slate-200 rounded-xl bg-slate-50/50 p-8">
              <UserIcon className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-bold text-slate-700">Select a user</h3>
              <p className="text-sm text-slate-500 mt-1">Choose a user from the directory to manage their access.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile layout ───────────────────────────────── */}
      <div className="lg:hidden flex flex-col gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input type="text" placeholder="ค้นหาผู้ใช้..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-sm outline-none focus:border-primary-400" />
        </div>

        {/* User list */}
        <div className="flex flex-col gap-2">
          {filteredUsers.map((u: any) => (
            <button key={u.user_id} onClick={() => setSelectedUser(u)}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 text-left active:bg-slate-50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-sm shrink-0">
                {u.username.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{u.username}</p>
                <p className="text-[10px] text-slate-400 truncate">{u.department_key || '-'} • {u.branch_name || '-'}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`w-2 h-2 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            </button>
          ))}
          {filteredUsers.length === 0 && <p className="text-center py-8 text-sm text-slate-400">ไม่พบผู้ใช้</p>}
        </div>
      </div>

      {/* Mobile bottom sheet — vaul (swipe to close, portal built-in) */}
      <Drawer.Root open={!!selectedUser && window.innerWidth < 1024} onOpenChange={(o) => { if (!o) setSelectedUser(null); }} handleOnly modal={false}>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-sheet bg-black/40 backdrop-blur-sm" onClick={() => setSelectedUser(null)} />
          <Drawer.Content className="fixed bottom-0 inset-x-0 z-sheet-content bg-slate-50 rounded-t-3xl outline-none flex flex-col" style={{ maxHeight: '90dvh' }}>
            <Drawer.Handle className="mx-auto mt-3 mb-1 h-1 w-12 rounded-full bg-slate-300 shrink-0" />
            <div className="overflow-y-auto px-4 pb-8 pt-2 flex-1">
              {selectedUser && <DetailPanel onClose={() => setSelectedUser(null)} />}
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>

      {/* Copy สิทธิ์ Modal */}
      {showCopyModal && (selectedUser ?? copyModalUserRef.current) && createPortal(
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-black/40 p-4" onClick={() => setShowCopyModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-3xl flex flex-col overflow-hidden shadow-xl max-h-[90vh]" onClick={e => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-800">Copy สิทธิ์</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">ไปให้ {(selectedUser ?? copyModalUserRef.current)?.first_name} {(selectedUser ?? copyModalUserRef.current)?.last_name}</p>
              </div>
              <button onClick={() => setShowCopyModal(false)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><X className="w-4 h-4" /></button>
            </div>

            <div className="p-4 flex flex-col gap-3">
              {/* Mode tabs */}
              <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs font-semibold">
                <button onClick={() => { setCopyMode('template'); setPreviewPerms([]); }} className={`flex-1 py-2 transition-colors ${copyMode === 'template' ? 'bg-primary-500 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>จาก Template</button>
                <button onClick={() => { setCopyMode('user'); setPreviewPerms([]); }} className={`flex-1 py-2 transition-colors ${copyMode === 'user' ? 'bg-primary-500 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>จาก User</button>
              </div>

              {copyMode === 'template' ? (
                <select
                  value={selectedTemplateId}
                  onChange={(e) => { setSelectedTemplateId(e.target.value ? Number(e.target.value) : ''); setPreviewPerms([]); }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-primary-400"
                >
                  <option value="">เลือก Template...</option>
                  {templates.map(t => <option key={t.template_id} value={t.template_id}>{t.template_name}</option>)}
                </select>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      autoFocus
                      value={copyUserSearch}
                      onChange={(e) => { setCopyUserSearch(e.target.value); setCopyFromUserId(''); setPreviewPerms([]); }}
                      placeholder="ค้นหาชื่อ User..."
                      className="w-full pl-8 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-none focus:border-primary-400"
                    />
                  </div>
                  {copyUserSearch && !copyFromUserId && (
                    <div className="max-h-36 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                      {users.filter(u => u.user_id !== selectedUser?.user_id).filter(u => {
                        const q = copyUserSearch.toLowerCase();
                        return u.first_name?.toLowerCase().includes(q) || u.last_name?.toLowerCase().includes(q) || u.username?.toLowerCase().includes(q);
                      }).map(u => (
                        <button key={u.user_id} type="button"
                          onClick={() => { setCopyFromUserId(u.user_id); setCopyUserSearch(`${u.first_name || u.username} ${u.last_name || ''}`.trim()); setPreviewPerms([]); }}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-slate-50 text-slate-700 transition-colors">
                          {u.first_name || u.username} {u.last_name || ''} <span className="text-slate-400">@{u.username}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Preview button */}
              {((copyMode === 'template' && selectedTemplateId) || (copyMode === 'user' && copyFromUserId)) && (
                <button onClick={loadPreview} disabled={previewLoading}
                  className="text-xs text-primary-600 underline underline-offset-2 text-left disabled:opacity-50">
                  {previewLoading ? 'กำลังโหลด...' : previewPerms.length > 0 ? `สิทธิ์ที่จะ copy (${previewPerms.filter(p => p.is_active).length} รายการ)` : '► ดูสิทธิ์ก่อน copy'}
                </button>
              )}

              {/* Preview matrix table */}
              {previewPerms.length > 0 && (() => {
                const activePerms = previewPerms.filter(p => p.is_active);
                if (activePerms.length === 0) return <p className="text-xs text-slate-400 text-center py-4">ไม่มีสิทธิ์ที่ active</p>;

                // lookup maps from matrixData
                const resourceNameMap = new Map<number, string>();
                const actionCodeMap = new Map<number, string>();
                if (matrixData?.resources) matrixData.resources.forEach((r: any) => resourceNameMap.set(Number(r.resource_id), r.resource_name || `Resource ${r.resource_id}`));
                if (matrixData?.actions) matrixData.actions.forEach((a: any) => actionCodeMap.set(Number(a.action_id), a.action_code || `A${a.action_id}`));

                // group by resource
                const resourceMap = new Map<number, { name: string; actions: Map<number, string> }>();
                activePerms.forEach(p => {
                  const rid = Number(p.resource_id);
                  const aid = Number(p.action_id);
                  const rname = resourceNameMap.get(rid) || p.resource_name || `Resource ${rid}`;
                  const acode = actionCodeMap.get(aid) || p.action_code || `A${aid}`;
                  if (!resourceMap.has(rid)) resourceMap.set(rid, { name: rname, actions: new Map() });
                  resourceMap.get(rid)!.actions.set(aid, acode);
                });

                // unique actions from matrixData order
                const actionList: [number, string][] = matrixData?.actions
                  ? matrixData.actions.map((a: any) => [Number(a.action_id), actionCodeMap.get(Number(a.action_id)) || `A${a.action_id}`] as [number, string]).filter(([aid]: [number, string]) => activePerms.some(p => Number(p.action_id) === aid))
                  : Array.from(new Map(activePerms.map(p => [Number(p.action_id), actionCodeMap.get(Number(p.action_id)) || `A${p.action_id}`])).entries()).sort((a, b) => a[0] - b[0]);

                return (
                  <div className="overflow-auto border border-slate-200 rounded-lg max-h-64">
                    <table className="w-full text-left border-collapse min-w-[400px]">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 uppercase tracking-wide">
                          <th className="py-2 px-3 min-w-[180px]">Resource</th>
                          {actionList.map(([aid, acode]) => (
                            <th key={aid} className="py-2 px-2 text-center font-mono">{acode}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {Array.from(resourceMap.entries()).map(([rid, res]) => (
                          <tr key={rid} className="hover:bg-slate-50">
                            <td className="py-1.5 px-3 text-slate-700 truncate max-w-[200px]">{res.name}</td>
                            {actionList.map(([aid]) => (
                              <td key={aid} className="py-1.5 px-2 text-center">
                                {res.actions.has(aid)
                                  ? <span className="inline-block w-4 h-4 rounded bg-primary-500" />
                                  : <span className="inline-block w-4 h-4 rounded bg-slate-100" />}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
              <button onClick={() => setShowCopyModal(false)} className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">ยกเลิก</button>
              <button
                onClick={() => { if (copyMode === 'template') handleApplyTemplate(); else handleCopyFromUser(); setShowCopyModal(false); }}
                disabled={(copyMode === 'template' ? !selectedTemplateId || applyingTemplate : !copyFromUserId || copyingUser)}
                className="px-4 py-2 text-sm font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:opacity-50 flex items-center gap-2"
              >
                <Copy className="w-3.5 h-3.5" /> Copy สิทธิ์
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* UserPermissions Modal */}
      {showUserPermissionsModal && (selectedUser ?? permModalUserRef.current) && matrixData && createPortal(
        <UserPermissionMatrixModal
          user={selectedUser ?? permModalUserRef.current}
          actions={matrixData.actions}
          resources={matrixData.resources}
          modules={matrixData.modules}
          onClose={() => { setShowUserPermissionsModal(false); permModalUserRef.current = null; }}
        />,
        document.body
      )}
    </div>
  );
}
