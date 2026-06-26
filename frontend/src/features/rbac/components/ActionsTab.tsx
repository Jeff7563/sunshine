import React, { useState, useEffect } from 'react';
import { rbacAPI } from '@/regionAPI/rbac/api';
import { toast } from 'sonner';
import { Alert } from '@/utils/sweetalert';
import { Plus, Edit2, Trash2, Power, X } from 'lucide-react';
import { RbacAction } from '@/regionAPI/rbac/types';
import { auditLogger } from "@/features/parameters/shared/utils/auditLogger";

interface ActionsTabProps {}

const ActionsTab: React.FC<ActionsTabProps> = () => {
  const [actions, setActions] = useState<RbacAction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingAction, setEditingAction] = useState<RbacAction | null>(null);

  const [form, setForm] = useState({
    action_code: '',
    action_name: '',
    description: '',
    is_active: true,
  });

  const fetchActions = async () => {
    try {
      setIsLoading(true);
      const data = await rbacAPI.listActions();
      setActions(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load actions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchActions();
  }, []);

  const handleOpenModal = (action?: RbacAction) => {
    if (action) {
      setEditingAction(action);
      setForm({
        action_code: action.action_code,
        action_name: action.action_name,
        description: action.description || '',
        is_active: action.is_active,
      });
    } else {
      setEditingAction(null);
      setForm({
        action_code: '',
        action_name: '',
        description: '',
        is_active: true,
      });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.action_code || !form.action_name) {
      toast.error('Please enter action code and name');
      return;
    }

    try {
      if (editingAction) {
        await rbacAPI.updateAction(editingAction.action_id, form);
        await auditLogger.logAction('UPDATE', 'SETUP_RBAC_ACTION', form.action_code || String(editingAction.action_id), 'แก้ไข Action', []);
        toast.success('Action updated successfully');
      } else {
        await rbacAPI.createAction(form);
        await auditLogger.logAction('CREATE', 'SETUP_RBAC_ACTION', form.action_code || form.action_name, 'สร้าง Action ใหม่', []);
        toast.success('Action created successfully');
      }
      setShowModal(false);
      fetchActions();
    } catch (error) {
      console.error(error);
      toast.error('Failed to save action');
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirm('Delete Action', 'Are you sure you want to delete this action?', 'warning');
    if (result.isConfirmed) {
      try {
        await rbacAPI.deleteAction(id);
        await auditLogger.logAction('DELETE', 'SETUP_RBAC_ACTION', String(id), `ลบ Action`, []);
        toast.success('Action deleted successfully');
        fetchActions();
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete action');
      }
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await rbacAPI.toggleActionStatus(id);
      await auditLogger.logAction('UPDATE', 'SETUP_RBAC_ACTION', String(id), `เปลี่ยนสถานะ Action`, []);
      fetchActions();
    } catch (error) {
      console.error(error);
      toast.error('Failed to toggle action status');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 relative">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-800">Actions Management</h2>
          <p className="text-sm text-slate-500 font-medium">Manage granular permissions like VIEW, CREATE, UPDATE</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-sm font-bold transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Action
        </button>
      </div>

      <div className="overflow-x-auto border border-slate-100 rounded-xl">
        <table className="w-full text-sm text-left">
          <thead className="text-[11px] text-slate-500 uppercase bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-bold tracking-wider">Action Code</th>
              <th className="px-4 py-3 font-bold tracking-wider">Name</th>
              <th className="px-4 py-3 font-bold tracking-wider">Description</th>
              <th className="px-4 py-3 font-bold tracking-wider text-center">Status</th>
              <th className="px-4 py-3 font-bold tracking-wider text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400 font-medium">Loading...</td>
              </tr>
            ) : actions.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400 font-medium">No actions found</td>
              </tr>
            ) : (
              actions.map((action) => (
                <tr key={action.action_id} className="border-b border-slate-50 hover:bg-slate-50/50">
                  <td className="px-4 py-3 font-mono text-indigo-600 font-medium">{action.action_code}</td>
                  <td className="px-4 py-3 font-medium text-slate-700">{action.action_name}</td>
                  <td className="px-4 py-3 text-slate-500">{action.description || '-'}</td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleToggle(action.action_id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors ${
                        action.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      <Power className="w-3 h-3" />
                      {action.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleOpenModal(action)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit Action"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(action.action_id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Action"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="font-bold text-slate-800">{editingAction ? 'Edit Action' : 'Create New Action'}</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-lg transition-colors"
                aria-label="ปิด"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-5 flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Action Code <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  value={form.action_code}
                  onChange={(e) => setForm({ ...form, action_code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="e.g. VIEW, CREATE"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Action Name <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  value={form.action_name}
                  onChange={(e) => setForm({ ...form, action_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  placeholder="e.g. View Data"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all min-h-[80px] resize-y"
                  placeholder="Optional description"
                />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition-all active:scale-95"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionsTab;
