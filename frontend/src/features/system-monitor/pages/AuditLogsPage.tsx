import { useState, useEffect, useMemo } from 'react';
import { auditAPI } from '@/regionAPI/audit/api';
import type { AuditActionLog } from '@/regionAPI/audit/types';
import { 
  TbSearch, TbFilter, TbDatabase, TbClock, TbFileDescription, 
  TbRefresh, TbX, TbCode, TbCheck, TbInfoCircle
} from 'react-icons/tb';

// Native date formatter instead of date-fns
const formatDate = (isoString: string) => {
  return new Intl.DateTimeFormat('th-TH', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(new Date(isoString));
};

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditActionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditActionLog | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await auditAPI.getActionLogs(1000); // Fetch up to 1000 recent logs
      setLogs(data);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Extract unique modules and actions for filters
  const modules = useMemo(() => Array.from(new Set(logs.map(log => log.module_name))).sort(), [logs]);
  const actions = useMemo(() => Array.from(new Set(logs.map(log => log.action_type))).sort(), [logs]);

  // Filter logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchSearch = 
        log.log_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.performed_by.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchModule = selectedModule === 'ALL' || log.module_name === selectedModule;
      const matchAction = selectedAction === 'ALL' || log.action_type === selectedAction;

      return matchSearch && matchModule && matchAction;
    });
  }, [logs, searchTerm, selectedModule, selectedAction]);

  const getActionColor = (action: string) => {
    switch (action.toUpperCase()) {
      case 'CREATE': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'UPDATE': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'DELETE': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'CANCEL': return 'bg-orange-100 text-orange-700 border-orange-200';
      default: return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-zinc-200/60">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="h-10 w-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
                <TbDatabase size={24} />
              </div>
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">System Audit Logs</h1>
            </div>
            <p className="text-zinc-500 text-sm ml-14">
              Monitor user actions, parameter changes, and system modifications in real-time.
            </p>
          </div>
          <button 
            onClick={fetchLogs}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-primary-50 text-primary-600 hover:bg-primary-100 rounded-xl font-semibold transition-colors disabled:opacity-50"
          >
            <TbRefresh className={loading ? "animate-spin" : ""} size={18} />
            {loading ? 'Refreshing...' : 'Refresh Logs'}
          </button>
        </div>

        {/* Filters Section */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-zinc-200/60 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by Log ID, Ref No, or User..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="relative">
              <TbFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <select 
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="pl-9 pr-8 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 appearance-none min-w-[160px]"
              >
                <option value="ALL">All Modules</option>
                {modules.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>

            <div className="relative">
              <TbFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <select 
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="pl-9 pr-8 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 appearance-none min-w-[140px]"
              >
                <option value="ALL">All Actions</option>
                {actions.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200/60 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase tracking-wider text-[11px] font-bold">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Module</th>
                  <th className="px-6 py-4">Ref No.</th>
                  <th className="px-6 py-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {loading && logs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                        <p>Loading audit logs...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-400">
                      <p>No audit logs found matching your filters.</p>
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-zinc-50/80 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <TbClock className="text-zinc-400" />
                          <span className="font-medium text-zinc-700">
                            {formatDate(log.performed_at)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-6 w-6 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                            {log.performed_by.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-zinc-900">{log.performed_by}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold tracking-wide ${getActionColor(log.action_type)}`}>
                          {log.action_type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-zinc-600 font-medium">{log.module_name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded text-xs">
                          {log.ref_no}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-primary-600 hover:bg-primary-50 font-semibold transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <TbFileDescription size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex items-center justify-between text-xs text-zinc-500 font-medium">
            <p>Showing {filteredLogs.length} of {logs.length} records</p>
            {/* Pagination could be added here in the future */}
          </div>
        </div>
      </div>

      {/* Changes Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-zinc-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[85vh] animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
              <div className="flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${getActionColor(selectedLog.action_type).replace('border', '')}`}>
                  <TbCode size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-zinc-900 tracking-tight">Audit Log Details</h3>
                  <p className="text-xs text-zinc-500 font-mono">{selectedLog.log_id}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedLog(null)}
                className="p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
              >
                <TbX size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50/50">
              
              {/* Meta Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-3 rounded-xl border border-zinc-200/60 shadow-sm">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold mb-1">Action</p>
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${getActionColor(selectedLog.action_type)}`}>
                    {selectedLog.action_type}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-xl border border-zinc-200/60 shadow-sm">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold mb-1">Module</p>
                  <p className="font-semibold text-zinc-700 text-sm truncate" title={selectedLog.module_name}>{selectedLog.module_name}</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-zinc-200/60 shadow-sm">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold mb-1">Ref No.</p>
                  <p className="font-mono text-zinc-600 text-sm truncate" title={selectedLog.ref_no}>{selectedLog.ref_no}</p>
                </div>
                <div className="bg-white p-3 rounded-xl border border-zinc-200/60 shadow-sm">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold mb-1">User</p>
                  <p className="font-semibold text-zinc-700 text-sm truncate" title={selectedLog.performed_by}>{selectedLog.performed_by}</p>
                </div>
              </div>

              {/* Timestamp & Reason */}
              <div className="bg-white rounded-xl border border-zinc-200/60 shadow-sm overflow-hidden">
                <div className="px-4 py-3 border-b border-zinc-100 flex items-center gap-2 bg-zinc-50">
                  <TbInfoCircle className="text-zinc-400" size={16} />
                  <span className="text-xs font-bold text-zinc-600 uppercase tracking-wider">Context</span>
                </div>
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-zinc-500 mb-1">Performed At</p>
                    <p className="text-sm font-medium text-zinc-900">
                      {formatDate(selectedLog.performed_at)}
                    </p>
                  </div>
                  {selectedLog.reason && (
                    <div>
                      <p className="text-xs text-zinc-500 mb-1">Reason</p>
                      <p className="text-sm font-medium text-zinc-900">{selectedLog.reason}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Changes Tracking */}
              {selectedLog.changes && selectedLog.changes.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-zinc-800 flex items-center gap-2">
                    <TbCheck className="text-emerald-500" />
                    Detected Changes ({selectedLog.changes.length})
                  </h4>
                  <div className="bg-white border border-zinc-200/60 rounded-xl shadow-sm overflow-hidden">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-xs">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Field</th>
                          <th className="px-4 py-3 font-semibold w-[40%] border-l border-zinc-200">Old Value</th>
                          <th className="px-4 py-3 font-semibold w-[40%] border-l border-zinc-200">New Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {selectedLog.changes.map((change, idx) => (
                          <tr key={idx} className="hover:bg-zinc-50/50">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-zinc-800">{change.field_label}</p>
                              <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{change.field_name}</p>
                            </td>
                            <td className="px-4 py-3 border-l border-zinc-100 font-mono text-xs text-rose-600 bg-rose-50/30 break-all">
                              {change.old_value || <span className="text-zinc-300 italic">null</span>}
                            </td>
                            <td className="px-4 py-3 border-l border-zinc-100 font-mono text-xs text-emerald-600 bg-emerald-50/30 break-all">
                              {change.new_value || <span className="text-zinc-300 italic">null</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-8 rounded-xl border border-zinc-200/60 border-dashed text-center">
                  <div className="inline-flex h-12 w-12 rounded-full bg-zinc-100 text-zinc-400 items-center justify-center mb-3">
                    <TbDatabase size={24} />
                  </div>
                  <h4 className="text-zinc-900 font-bold mb-1">No Changes Detected</h4>
                  <p className="text-zinc-500 text-sm">This action did not record any specific field changes.</p>
                </div>
              )}

            </div>
            
            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-zinc-100 bg-zinc-50 rounded-b-2xl flex justify-end">
              <button 
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2 bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900 rounded-xl font-semibold shadow-sm transition-colors text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
