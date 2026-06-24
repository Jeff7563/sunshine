'use client';

import { useMemo, useState } from 'react';
import { Save, Settings2, Search, User as UserIcon, Shield, Building2, Copy } from 'lucide-react';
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
  handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
  handleSaveUserCompanies?: (userId: number, companyIds: number[]) => void;
  handleSaveUserBranches?: (userId: number, branchIds: number[]) => void;
  handleToggleUserStatus?: (userId: number, isActive: boolean) => void;
  matrixData?: any;
}

export default function UsersTab({
  users,
  roles,
  companies = [],
  branchesList = [],
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  handleSaveUserCompanies,
  handleSaveUserBranches,
  handleToggleUserStatus,
  matrixData,
}: UsersTabProps) {
  const [editedRoles, setEditedRoles] = useState<string[]>([]);
  const [editedCompanies, setEditedCompanies] = useState<number[]>([]);
  const [editedBranches, setEditedBranches] = useState<number[]>([]);
  const [showUserPermissionsModal, setShowUserPermissionsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | ''>('');
  const [applyingTemplate, setApplyingTemplate] = useState(false);

  useMemo(() => {
    if (selectedUser) {
      setEditedRoles(Array.isArray(selectedUser.roles) ? selectedUser.roles : []);
      setEditedCompanies(Array.isArray(selectedUser.company_os_ids) ? selectedUser.company_os_ids : []);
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

  const handleApplyTemplate = async () => {
    if (!selectedTemplateId || !selectedUser) return;
    setApplyingTemplate(true);
    try {
      const perms = await rbacAPI.getTemplatePermissions(Number(selectedTemplateId));
      if (!perms || perms.length === 0) {
        toast.info('Template เธเธตเนเธขเธฑเธเนเธกเนเธกเธตเธเธฒเธฃเธ•เธฑเนเธเธเนเธฒเธชเธดเธ—เธเธดเนเนเธ”เน');
        return;
      }
      
      const payload = perms.map((p: any) => ({
        user_id: selectedUser.user_id,
        resource_id: p.resource_id,
        action_id: p.action_id,
        is_active: p.is_active
      }));

      await rbacAPI.saveUserPermissionsBulk({ permissions: payload });
      toast.success('เธ”เธถเธเธชเธดเธ—เธเธดเนเธเธฒเธ Template เธกเธฒเนเธชเนเธเธเธฑเธเธเธฒเธเธชเธณเน€เธฃเนเธ!');
    } catch (err: any) {
      toast.error('เนเธกเนเธชเธฒเธกเธฒเธฃเธ–เธ”เธถเธเธชเธดเธ—เธเธดเนเธเธฒเธ Template เนเธ”เน');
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
    handleSaveUserRoles(selectedUser.user_id, editedRoles);
    if (handleSaveUserCompanies) {
      handleSaveUserCompanies(selectedUser.user_id, editedCompanies);
    }
    if (handleSaveUserBranches) {
      handleSaveUserBranches(selectedUser.user_id, editedBranches);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 pb-10">
      <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">User Management</h2>
          <p className="text-sm text-slate-500 mt-1">Manage user roles and company access.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Selection List (Left Column) */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
          <div className="sticky top-[100px] flex flex-col gap-4">
            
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
                          {u.department_key || 'No Dept'} โ€ข {u.branch_name || 'No Branch'}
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
          {selectedUser ? (
            <div className="flex flex-col gap-4">
              
              {/* Profile Header and Global Save */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary-500 text-white flex items-center justify-center text-lg font-bold">
                    {selectedUser.username.substring(0, 2).toUpperCase()}
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-slate-800 leading-none">
                        {selectedUser.first_name} {selectedUser.last_name}
                      </h2>
                      <div 
                        className={`w-2.5 h-2.5 rounded-full ${selectedUser.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} 
                        title={selectedUser.is_active ? 'Active' : 'Inactive'}
                      ></div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-xs text-slate-500 font-medium">@{selectedUser.username}</span>
                      <span className="text-slate-300">โ€ข</span>
                      <span className="text-xs text-slate-600">
                        {selectedUser.department_key || 'No Department'}
                      </span>
                      <span className="text-slate-300">โ€ข</span>
                      <span className="text-xs text-slate-600">
                        {selectedUser.branch_name || 'No Branch'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {matrixData && (
                    <button
                      onClick={() => setShowUserPermissionsModal(true)}
                      className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
                    >
                      <Settings2 className="w-4 h-4" /> เธชเธดเธ—เธเธดเนเธฃเธฒเธขเธเธธเธเธเธฅ
                    </button>
                  )}
                  
                  <div className="flex items-center gap-2 border-l border-slate-200 pl-4 ml-2">
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value ? Number(e.target.value) : '')}
                      className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                    >
                      <option value="">-- เน€เธฅเธทเธญเธ Template --</option>
                      {templates.map(t => (
                        <option key={t.template_id} value={t.template_id}>{t.template_name}</option>
                      ))}
                    </select>
                    <button
                      onClick={handleApplyTemplate}
                      disabled={!selectedTemplateId || applyingTemplate}
                      className="px-3 py-2 bg-orange-100 hover:bg-orange-200 text-orange-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
                      title="เธเธฑเธ”เธฅเธญเธเธชเธดเธ—เธเธดเนเธเธฒเธ Template เธฅเธเธเธเธฑเธเธเธฒเธเธเธเธเธตเน"
                    >
                      <Copy className="w-4 h-4" /> {applyingTemplate ? 'Applying...' : 'Apply Template'}
                    </button>
                  </div>
                  <button
                    onClick={handleSaveAll}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" /> Save All
                  </button>
                </div>
              </div>

              {/* Two Column Grid for Roles & Companies */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                
                {/* Roles Management */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Shield className="w-4 h-4 text-slate-400" /> Assigned Roles
                  </h3>
                  
                  <div className="flex flex-col gap-1.5 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                    {roles.map((r: any) => {
                      const hasRole = editedRoles.includes(r.role_code);
                      return (
                        <label
                          key={r.role_code}
                          className={`flex items-center gap-3 py-1.5 px-3 rounded-lg cursor-pointer transition-colors hover:bg-slate-50`}
                        >
                          <input
                            type="checkbox"
                            checked={hasRole}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEditedRoles([...editedRoles, r.role_code]);
                              } else {
                                setEditedRoles(editedRoles.filter((code) => code !== r.role_code));
                              }
                            }}
                            className={`w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-all`}
                          />
                          <span className={`text-sm ${hasRole ? 'font-bold text-slate-800' : 'text-slate-700'}`}>
                            {r.role_code}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Companies Management */}
                <div className="bg-white rounded-xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Building2 className="w-4 h-4 text-slate-400" /> Assigned Companies
                  </h3>
                  
                  <div className="flex flex-col gap-1.5 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
                    {companies.map((c: any) => {
                      const cId = c.OgMainCompanyId || c.company_os_id || c.id;
                      const cName = c.OgCompanyName || c.company_name || c.name || `เธเธฃเธดเธฉเธฑเธ— ${cId}`;
                      const hasCompany = editedCompanies.includes(cId);
                      return (
                        <label
                          key={cId}
                          className={`flex items-center gap-3 py-1.5 px-3 rounded-lg cursor-pointer transition-colors hover:bg-slate-50`}
                        >
                          <input
                            type="checkbox"
                            checked={hasCompany}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEditedCompanies([...editedCompanies, cId]);
                              } else {
                                setEditedCompanies(editedCompanies.filter((id) => id !== cId));
                              }
                            }}
                            className={`w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-all`}
                          />
                          <span className={`text-sm ${hasCompany ? 'font-bold text-slate-800' : 'text-slate-700'}`}>
                            {cName}
                          </span>
                        </label>
                      );
                    })}
                    {companies.length === 0 && (
                      <div className="text-center py-6 text-sm text-slate-500">
                        No companies found
                      </div>
                    )}
                  </div>
                </div>

                {/* Branches Management */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 xl:col-span-2">
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Building2 className="w-4 h-4 text-slate-400" /> Assigned Branches
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-1.5 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                    {branchesList.map((b: any) => {
                      const bId = b.branch_id;
                      const bName = b.branch_name;
                      const hasBranch = editedBranches.includes(bId);
                      return (
                        <label
                          key={bId}
                          className={`flex items-center gap-3 py-1.5 px-3 rounded-lg cursor-pointer transition-colors hover:bg-slate-50`}
                        >
                          <input
                            type="checkbox"
                            checked={hasBranch}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setEditedBranches([...editedBranches, bId]);
                              } else {
                                setEditedBranches(editedBranches.filter((id) => id !== bId));
                              }
                            }}
                            className={`w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-all`}
                          />
                          <span className={`text-sm truncate ${hasBranch ? 'font-bold text-slate-800' : 'text-slate-700'}`}>
                            {bName}
                          </span>
                        </label>
                      );
                    })}
                    {branchesList.length === 0 && (
                      <div className="text-center py-6 text-sm text-slate-500 col-span-full">
                        No branches found
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border border-slate-200 rounded-xl bg-slate-50/50 p-8">
              <UserIcon className="w-12 h-12 text-slate-300 mb-4" />
              <h3 className="text-lg font-bold text-slate-700">Select a user</h3>
              <p className="text-sm text-slate-500 mt-1">
                Choose a user from the directory to manage their access.
              </p>
            </div>
          )}
        </div>
      </div>

      {showUserPermissionsModal && selectedUser && matrixData && (
        <UserPermissionMatrixModal
          user={selectedUser}
          actions={matrixData.actions}
          resources={matrixData.resources}
          modules={matrixData.modules}
          onClose={() => setShowUserPermissionsModal(false)}
        />
      )}
    </div>
  );
}
