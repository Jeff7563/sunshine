'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Grid, Save } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/regionAPI/http';
interface MatrixTabProps {
  matrixSelectedRole: number | null;
  setMatrixSelectedRole: React.Dispatch<React.SetStateAction<number | null>>;
  roles: any[];
  matrixData: {
    actions: any[];
    resources: any[];
    role_permissions: any[];
  };
  handleMatrixUpdate: () => void | Promise<void>;
}

interface ResourceTree {
  resource_id: number;
  parent_resource_id: number | null;
  level: number;
  resource_name: string;
  resource_code: string;
}

const MatrixTab: React.FC<MatrixTabProps> = ({
  matrixSelectedRole,
  setMatrixSelectedRole,
  roles,
  matrixData,
  handleMatrixUpdate,
}) => {
  const [localGrants, setLocalGrants] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const safeRoles = Array.isArray(roles) ? roles : [];
  const safeActions = Array.isArray(matrixData?.actions) ? matrixData.actions : [];
  const safeResources = Array.isArray(matrixData?.resources) ? matrixData.resources : [];
  const safeRolePermissions = Array.isArray(matrixData?.role_permissions) ? matrixData.role_permissions : [];

  const resourceTree: ResourceTree[] = safeResources.map((res: any) => ({
    resource_id: res.resource_id,
    parent_resource_id: res.parent_resource_id ?? null,
    level: Number(res.level ?? 0),
    resource_name: String(res.resource_name ?? ''),
    resource_code: String(res.resource_code ?? ''),
  }));

  const baseGrants = useMemo(() => {
    if (!matrixSelectedRole) {
      return {} as Record<string, boolean>;
    }
    const base: Record<string, boolean> = {};
    safeRolePermissions.forEach((p: any) => {
      if (Number(p?.role_id) !== Number(matrixSelectedRole)) {
        return;
      }
      const key = `${Number(p.resource_id)}-${Number(p.action_id)}`;
      base[key] = true;
    });
    return base;
  }, [matrixSelectedRole, safeRolePermissions]);

  useEffect(() => {
    if (!matrixSelectedRole && safeRoles.length > 0) {
      setMatrixSelectedRole(Number(safeRoles[0].role_id));
    }
  }, [matrixSelectedRole, safeRoles, setMatrixSelectedRole]);

  useEffect(() => {
    setLocalGrants(baseGrants);
  }, [baseGrants]);

  const toggleMatrixCell = (_roleId: number, resourceId: number, actionId: number) => {
    const key = `${resourceId}-${actionId}`;
    setLocalGrants((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const resetMatrixDraft = () => {
    setLocalGrants(baseGrants);
  };

  const selectAllMatrixCells = () => {
    const all: Record<string, boolean> = {};
    resourceTree.forEach((res) => {
      safeActions.forEach((action) => {
        all[`${res.resource_id}-${action.action_id}`] = true;
      });
    });
    setLocalGrants(all);
  };

  const clearAllMatrixCells = () => {
    setLocalGrants({});
  };

  const handleSaveMatrix = async () => {
    if (!matrixSelectedRole) {
      return;
    }

    const grants = Object.entries(localGrants)
      .filter(([, isActive]) => !!isActive)
      .map(([key]) => {
        const [resource_id, action_id] = key.split('-').map(Number);
        return { resource_id, action_id };
      });

    setSaving(true);
    try {
      await api.post('/api/rbac/matrix', {
        role_id: matrixSelectedRole,
        grants,
      });
      await Promise.resolve(handleMatrixUpdate());
      toast.success('à¸šà¸±à¸™à¸—à¸¶à¸ Matrix à¸ªà¸´à¸—à¸˜à¸´à¹Œà¸ªà¸³à¹€à¸£à¹‡à¸ˆ');
    } catch {
      toast.error('à¸šà¸±à¸™à¸—à¸¶à¸ Matrix à¹„à¸¡à¹ˆà¸ªà¸³à¹€à¸£à¹‡à¸ˆ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col gap-6"
    >
      <div className="border-b border-zinc-200 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-wider uppercase text-zinc-900">à¸•à¸²à¸£à¸²à¸‡à¸ªà¸´à¸—à¸˜à¸´à¹Œà¸£à¸°à¸šà¸šà¸ªà¸²à¸à¸¥ (Permission Matrix)</h2>
          <p className="text-xs text-zinc-500 mt-1">à¸§à¸´à¹€à¸„à¸£à¸²à¸°à¸«à¹Œà¸„à¸§à¸²à¸¡à¸ªà¸±à¸¡à¸žà¸±à¸™à¸˜à¹Œà¹à¸šà¸šà¸ªà¸­à¸‡à¸¡à¸´à¸•à¸´ (Resources/Modules vs Actions) à¸ªà¸²à¸¡à¸²à¸£à¸–à¸„à¸¥à¸´à¸à¹€à¸žà¸·à¹ˆà¸­à¸ªà¸¥à¸±à¸šà¹€à¸›à¸¥à¸µà¹ˆà¸¢à¸™à¹„à¸”à¹‰à¸—à¸±à¸™à¸—à¸µ</p>
        </div>
        
        {/* Select Active Role Selector */}
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">à¸šà¸—à¸šà¸²à¸— (Role):</label>
          <select
            value={matrixSelectedRole || ''}
            onChange={e => setMatrixSelectedRole(Number(e.target.value))}
            className="bg-white border border-zinc-300 rounded-none px-3.5 py-1.5 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none font-medium uppercase tracking-wider"
          >
            {safeRoles.map(r => (
              <option key={r.role_id} value={r.role_id}>{r.role_name} ({r.role_code})</option>
            ))}
          </select>
        </div>
      </div>

      {matrixSelectedRole ? (
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex-1 overflow-auto border border-zinc-200">
            <table className="w-full text-left border-collapse min-w-[650px]">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] text-zinc-400 font-medium uppercase tracking-widest sticky top-0 z-10">
                  <th className="py-3 px-5 w-80 font-semibold">Resource / à¸Ÿà¸±à¸‡à¸à¹Œà¸Šà¸™à¸à¸²à¸£à¸—à¸³à¸‡à¸²à¸™à¸¢à¹ˆà¸­à¸¢</th>
                  {safeActions.map(action => (
                    <th key={action.action_id} className="py-3 px-2 text-center w-24 font-mono font-semibold">{action.action_code}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 text-xs">
                {resourceTree.map(res => {
                  const isParent = resourceTree.some(r => r.parent_resource_id === res.resource_id);
                  return (
                    <tr key={res.resource_id} className="hover:bg-zinc-50/50 transition-colors">
                      <td className="py-3.5 px-5 font-semibold">
                        <div className="flex items-center gap-2" style={{ paddingLeft: `${res.level * 20}px` }}>
                          {!isParent && <div className="w-1.5 h-1.5 bg-zinc-300 ml-1.5 mr-1" />}
                          {isParent && <ChevronRight className="w-3 h-3 text-zinc-400" />}
                          <span className={res.level === 0 ? 'text-zinc-950 font-semibold tracking-wide' : 'text-zinc-500 font-medium'}>
                            {res.resource_name}
                          </span>
                          <span className="text-[9px] text-zinc-400 font-mono font-medium ml-1.5 bg-zinc-100 px-1 py-0.5">
                            {res.resource_code}
                          </span>
                        </div>
                      </td>
                      
                      {safeActions.map(action => {
                        const key = `${res.resource_id}-${action.action_id}`;
                        const isActive = !!localGrants[key];
                        return (
                          <td 
                            key={action.action_id} 
                            className="py-3 px-2 text-center cursor-pointer select-none"
                            onClick={() => toggleMatrixCell(matrixSelectedRole!, res.resource_id, action.action_id)}
                          >
                            <div className={`w-6 h-6 mx-auto flex items-center justify-center border transition-all ${
                              isActive 
                                ? 'bg-orange-500 border-orange-500 text-white' 
                                : 'bg-white border-zinc-200 hover:border-zinc-400 text-zinc-300 hover:text-zinc-700'
                            }`}>
                              {isActive ? (
                                <div className="w-2.5 h-2.5 bg-white rounded-full" />
                              ) : (
                                <div className="w-1 h-1 bg-zinc-200 rounded-full" />
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Floating Save Matrix Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={selectAllMatrixCells}
              className="px-4 py-2 border border-zinc-200 hover:border-zinc-450 text-zinc-650 hover:text-zinc-950 text-xs font-medium uppercase tracking-wider transition-all"
            >
              à¹€à¸¥à¸·à¸­à¸à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
            </button>
            <button
              onClick={clearAllMatrixCells}
              className="px-4 py-2 border border-zinc-200 hover:border-zinc-450 text-zinc-650 hover:text-zinc-950 text-xs font-medium uppercase tracking-wider transition-all"
            >
              à¸¢à¸à¹€à¸¥à¸´à¸à¸—à¸±à¹‰à¸‡à¸«à¸¡à¸”
            </button>
            <button
              onClick={resetMatrixDraft}
              className="px-4 py-2 border border-zinc-200 hover:border-zinc-450 text-zinc-650 hover:text-zinc-950 text-xs font-medium uppercase tracking-wider transition-all"
            >
              à¸¢à¸à¹€à¸¥à¸´à¸à¸à¸²à¸£à¹à¸à¹‰à¹„à¸‚
            </button>
            <button
              onClick={handleSaveMatrix}
              disabled={saving}
              className="px-5 py-2 bg-zinc-950 hover:bg-zinc-900 disabled:opacity-60 text-white text-xs font-medium uppercase tracking-wider shadow transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'à¸à¸³à¸¥à¸±à¸‡à¸šà¸±à¸™à¸—à¸¶à¸...' : 'à¸šà¸±à¸™à¸—à¸¶à¸ Matrix à¸ªà¸´à¸—à¸˜à¸´à¹Œ'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-zinc-400">
          <Grid className="w-12 h-12 text-zinc-200 stroke-1 mb-3" />
          <p className="font-medium text-xs uppercase tracking-wider">à¹„à¸¡à¹ˆà¸žà¸šà¸šà¸—à¸šà¸²à¸—à¹ƒà¸™à¸à¸²à¸™à¸‚à¹‰à¸­à¸¡à¸¹à¸¥</p>
        </div>
      )}
    </motion.div>
  );
};

export default MatrixTab;

