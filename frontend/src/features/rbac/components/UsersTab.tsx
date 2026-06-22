import { SectionTitle } from '@/components';
'use client';

import { useMemo, useState } from 'react';
import { Save, Settings2 } from 'lucide-react';
import UserPermissionMatrixModal from './UserPermissionMatrixModal';

interface UsersTabProps {
  users: any[];
  roles: any[];
  companies?: any[];
  selectedUser: any | null;
  setSelectedUser: (user: any | null) => void;
  handleSaveUserRoles: (userId: number, roleCodes: string[]) => void;
  handleSaveUserCompanies?: (userId: number, companyIds: number[]) => void;
  matrixData?: any;
}

export default function UsersTab({
  users,
  roles,
  companies = [],
  selectedUser,
  setSelectedUser,
  handleSaveUserRoles,
  handleSaveUserCompanies,
  matrixData,
}: UsersTabProps) {
  const [editedRoles, setEditedRoles] = useState<string[]>([]);
  const [editedCompanies, setEditedCompanies] = useState<number[]>([]);
  const [showUserPermissionsModal, setShowUserPermissionsModal] = useState(false);

  // Update local edit state when selected user changes
  useMemo(() => {
    if (selectedUser) {
      setEditedRoles(Array.isArray(selectedUser.roles) ? selectedUser.roles : []);
      setEditedCompanies(Array.isArray(selectedUser.company_ids) ? selectedUser.company_ids : []);
    } else {
      setEditedRoles([]);
      setEditedCompanies([]);
    }
  }, [selectedUser]);

  return (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">User Management</h2>
        <span className="text-xs text-slate-500 font-medium">Manage user roles and company access</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Selection List */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="sticky top-[100px]">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500">เลือกผู้ใช้งาน</h3>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{users.length} Users</span>
                <button
                  onClick={async () => {
                    try {
                      const { accintraAPI } = await import('@/regionAPI/accintra/api');
                      const { toast } = await import('sonner');
                      const count = await accintraAPI.syncIntraUsers();
                      toast.success(`ดึงข้อมูลพนักงานสำเร็จ: ${count} คน`);
                      // Assume the parent component passed a refresh function, but we can't easily call fetchUsers here if it's not a prop.
                      // Since we don't have fetchUsers, we'll ask the user to reload or we can add fetchUsers prop later.
                      window.location.reload();
                    } catch (error) {
                      console.error("Sync error:", error);
                      const { toast } = await import('sonner');
                      toast.error('ดึงข้อมูลพนักงานไม่สำเร็จ');
                    }
                  }}
                  className="px-2 py-1 bg-teal-50 hover:bg-teal-100 text-teal-600 rounded-lg text-[10px] font-bold transition-colors border border-teal-200"
                >
                  🔄 ดึงข้อมูล Intra
                </button>
              </div>
            </div>
            
            <div className="flex flex-col gap-2 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {users.map((u: any) => {
                const isSelected = selectedUser?.user_id === u.user_id;
                return (
                  <button
                    key={u.user_id}
                    onClick={() => setSelectedUser(u)}
                    className={`text-left p-3 rounded-xl transition-all duration-300 border ${
                      isSelected 
                      ? 'bg-primary-50 border-primary-500 shadow-[0_2px_10px_rgba(249,115,22,0.15)]' 
                      : 'bg-white border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${
                        isSelected ? 'bg-primary-500 text-white shadow-[0_0_10px_rgba(249,115,22,0.4)]' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {u.username.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold truncate transition-colors ${isSelected ? 'text-primary-800' : 'text-slate-700'}`}>{u.username}</p>
                        <p className="text-[10px] text-slate-400 font-medium tracking-wide mt-0.5">{u.department} • {u.branch}</p>
                      </div>
                      <div className={`w-2 h-2 rounded-full ${u.is_active ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]' : 'bg-red-400'}`}></div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* User Details & Permissions */}
        <div className="lg:col-span-2">
          {selectedUser ? (
            <div className="flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
              {/* Profile Card */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col relative">
                <div className="flex items-start gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-primary-500 text-white flex items-center justify-center text-2xl font-black shadow-[0_4px_15px_rgba(249,115,22,0.4)]">
                    {selectedUser.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-slate-800">{selectedUser.first_name} {selectedUser.last_name}</h2>
                    <p className="text-sm font-medium text-slate-500 mb-3">@{selectedUser.username}</p>
                    
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                        {selectedUser.department}
                      </span>
                      <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                        {selectedUser.branch}
                      </span>
                      {selectedUser.is_active ? (
                        <span className="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-red-50 border border-red-200 text-red-600 rounded-md text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Roles Management */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Assigned Roles</h3>
                  <div className="flex items-center gap-2">
                    {matrixData && (
                      <button
                        onClick={() => setShowUserPermissionsModal(true)}
                        className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 border border-indigo-200"
                      >
                        <Settings2 className="w-3.5 h-3.5" /> กำหนดสิทธิ์รายบุคคล
                      </button>
                    )}
                    <button
                      onClick={() => handleSaveUserRoles(selectedUser.user_id, editedRoles)}
                      className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-bold transition-colors shadow-[0_4px_10px_rgba(249,115,22,0.3)] flex items-center gap-2"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Roles
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {roles.map((r: any) => {
                    const hasRole = editedRoles.includes(r.role_code);
                    return (
                      <label
                        key={r.role_code}
                        className={`flex items-start gap-3 p-3 border rounded-xl cursor-pointer transition-all duration-200 ${
                          hasRole 
                          ? 'border-primary-400 bg-primary-50/50 shadow-sm' 
                          : 'border-slate-200 bg-white hover:border-primary-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="relative flex items-center justify-center mt-0.5">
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
                            className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-all"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-bold uppercase tracking-wider truncate ${hasRole ? 'text-primary-800' : 'text-slate-700'}`}>
                            {r.role_code}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5 truncate">{r.role_name}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Companies Management */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col">
                <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Assigned Companies</h3>
                  <button
                    onClick={() => handleSaveUserCompanies && handleSaveUserCompanies(selectedUser.user_id, editedCompanies)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Companies
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {companies.map((c: any) => {
                    const cId = c.OgMainCompanyId || c.company_id || c.id;
                    const cName = c.OgCompanyName || c.company_name || c.name || `บริษัท ${cId}`;
                    const hasCompany = editedCompanies.includes(cId);
                    return (
                      <label
                        key={cId}
                        className={`flex items-start gap-3 p-3 border rounded-xl cursor-pointer transition-all duration-200 ${
                          hasCompany 
                          ? 'border-indigo-400 bg-indigo-50/50 shadow-sm' 
                          : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="relative flex items-center justify-center mt-0.5">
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
                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 transition-all"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-bold uppercase tracking-wider truncate ${hasCompany ? 'text-indigo-800' : 'text-slate-700'}`}>
                            {c.tax_id || 'NO TAX ID'}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2">{cName}</p>
                        </div>
                      </label>
                    );
                  })}
                  {companies.length === 0 && (
                    <div className="col-span-full text-center py-6 text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      ไม่พบข้อมูลบริษัท (หรือยังไม่ได้ดึงข้อมูล)
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center border border-dashed border-slate-200 rounded-2xl bg-white p-8">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 mb-4 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <p className="text-sm font-bold text-slate-500">Select a user to manage</p>
              <p className="text-xs text-slate-400 mt-1">Choose a user from the list on the left to view and edit their roles.</p>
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
