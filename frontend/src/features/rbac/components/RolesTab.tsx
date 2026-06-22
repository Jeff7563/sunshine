import { SectionTitle } from '@/components';
'use client';

import React from 'react';
import { Plus, Trash2, Shield, Settings2 } from 'lucide-react';

interface RolesTabProps {
  roles: any[];
  newRole: { role_code: string; role_name: string; description: string };
  setNewRole: React.Dispatch<React.SetStateAction<any>>;
  handleCreateRole: (e: React.FormEvent) => void;
  handleDeleteRole: (roleId: number) => void;
  setMatrixSelectedRole: (roleId: number) => void;
  setActiveTab: (tab: string) => void;
}

export default function RolesTab({
  roles,
  newRole,
  setNewRole,
  handleCreateRole,
  handleDeleteRole,
  setMatrixSelectedRole,
  setActiveTab,
}: RolesTabProps) {
  return (
    <div className="flex-1 flex flex-col gap-6 animate-in fade-in duration-500 pb-10">
      <div className="flex items-center justify-between mb-2 border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-800">Role Management</h2>
        <span className="text-xs text-slate-500 font-medium">Create and manage system roles</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* Create Role Form */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm flex flex-col">
          <div className="flex items-start justify-between gap-3 mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Create New Role</h3>
              <p className="mt-1 text-[10px] text-slate-500 font-medium uppercase tracking-wider">Define role code and details</p>
            </div>
            <span className="inline-flex items-center rounded-lg bg-primary-50 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-primary-600">
              New Role
            </span>
          </div>

          <form onSubmit={handleCreateRole} className="flex flex-col gap-4 relative z-10">
            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5 block">Role Code</label>
              <input
                type="text"
                required
                value={newRole.role_code}
                onChange={e => setNewRole({ ...newRole, role_code: e.target.value.toUpperCase() })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. SALE_MANAGER"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5 block">Role Name</label>
              <input
                type="text"
                required
                value={newRole.role_name}
                onChange={e => setNewRole({ ...newRole, role_name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none"
                placeholder="e.g. Sales Manager"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1.5 block">Description</label>
              <textarea
                value={newRole.description}
                onChange={e => setNewRole({ ...newRole, description: e.target.value })}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs focus:border-primary-400 focus:ring focus:ring-primary-100 transition-all outline-none h-24 resize-none"
                placeholder="Details..."
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 mt-2"
            >
              <Plus className="w-4 h-4" />
              Create Role
            </button>
          </form>
        </div>

        {/* Roles List */}
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800">All Roles</h3>
              <p className="mt-1 text-[10px] text-slate-500 font-medium uppercase tracking-wider">Manage existing roles</p>
            </div>
            <span className="inline-flex items-center rounded-lg bg-slate-50 px-3 py-1 text-[10px] font-bold text-slate-500 border border-slate-100">
              {roles.length} Roles
            </span>
          </div>

          <div className="flex-1 overflow-auto p-6 max-h-[600px] custom-scrollbar">
            {roles.length === 0 ? (
              <div className="flex flex-col h-full min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center">
                <Shield className="w-12 h-12 text-slate-300 mb-3" />
                <p className="text-sm font-bold text-slate-500">No roles found</p>
                <p className="mt-2 text-xs text-slate-400">Create a new role to get started.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {roles.map((r) => (
                  <div key={r.role_id} className="group relative rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-slate-200">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="inline-flex items-center rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white">
                            {r.role_code}
                          </span>
                          <span className="inline-flex items-center rounded px-2 py-0.5 text-[10px] font-bold text-slate-400 border border-slate-100">
                            ID: {r.role_id}
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-slate-800 truncate">{r.role_name}</h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 line-clamp-2">{r.description || 'ไม่มีคำอธิบาย...'}</p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <button
                          onClick={() => handleDeleteRole(r.role_id)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-100 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                          aria-label={`delete-role-${r.role_id}`}
                          title="Delete Role"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-50 pt-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Advanced Settings</span>
                      <button
                        onClick={() => {
                          setMatrixSelectedRole(r.role_id);
                          setActiveTab('matrix');
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-1.5 text-[10px] font-bold text-primary-600 transition-colors hover:bg-primary-100"
                      >
                        <Settings2 className="w-3.5 h-3.5" />
                        Matrix Config
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
