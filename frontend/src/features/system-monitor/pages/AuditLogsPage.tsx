import { useState, useMemo } from 'react';
import { useActionLogs } from '@/regionAPI/audit/audit_action_log/hook';
import type { AuditActionLog } from '@/regionAPI/audit/audit_action_log/types';
import { 
  Search, Filter, RefreshCw, X, FileText, ChevronRight, History, ArrowUpDown, Edit, User, Calendar, Box, Hash, LayoutDashboard, Shield, ShieldAlert, Activity, CheckCircle2
} from 'lucide-react';

const formatDate = (isoString: string) => {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(new Date(isoString)).replace(',', '');
};

const formatTimeOnly = (isoString: string) => {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).format(new Date(isoString));
};

export default function AuditLogsPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('ALL');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditActionLog | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>({ key: 'performed_at', direction: 'desc' });
  
  // Build filters for React Query
  const filters: any = { limit: 500 };
  if (selectedModule !== 'ALL') filters.module_name = selectedModule;
  if (selectedAction !== 'ALL') filters.action_type = selectedAction;
  if (searchTerm) filters.performed_by = searchTerm;
  if (startDate) filters.start_date = new Date(startDate).toISOString();
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    filters.end_date = end.toISOString();
  }

  // React Query 🔥
  const { data: logs = [], isLoading: loading, refetch } = useActionLogs(filters);

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const modules = useMemo(() => Array.from(new Set(logs.map(log => log.module_name))).sort(), [logs]);
  const actions = useMemo(() => Array.from(new Set(logs.map(log => log.action_type))).sort(), [logs]);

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

  const sortedLogs = useMemo(() => {
    let sortableItems = [...filteredLogs];
    if (sortConfig !== null) {
      sortableItems.sort((a: any, b: any) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [filteredLogs, sortConfig]);

  // Find historical logs for the selected record
  const historyLogs = useMemo(() => {
    if (!selectedLog || !selectedLog.ref_no) return [];
    return logs
      .filter(log => log.ref_no === selectedLog.ref_no && log.module_name === selectedLog.module_name)
      .sort((a, b) => new Date(b.performed_at).getTime() - new Date(a.performed_at).getTime());
  }, [selectedLog, logs]);

  const getActionColor = (action: string) => {
    if (action.includes('CREATE') || action.includes('ADD') || action.includes('INSERT')) return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    if (action.includes('UPDATE') || action.includes('EDIT')) return 'bg-amber-100 text-amber-700 border-amber-200';
    if (action.includes('DELETE') || action.includes('REMOVE')) return 'bg-rose-100 text-rose-700 border-rose-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  const getStatusDot = (action: string) => {
    if (action.includes('CREATE') || action.includes('ADD')) return 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]';
    if (action.includes('UPDATE') || action.includes('EDIT')) return 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]';
    if (action.includes('DELETE') || action.includes('REMOVE')) return 'bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]';
    return 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]';
  };

  // Calculate Dashboard Metrics
  const metrics = useMemo(() => {
    const total = logs.length;
    let creates = 0;
    let updates = 0;
    let deletes = 0;

    logs.forEach(log => {
      if (log.action_type.includes('CREATE') || log.action_type.includes('ADD') || log.action_type.includes('INSERT')) creates++;
      else if (log.action_type.includes('UPDATE') || log.action_type.includes('EDIT')) updates++;
      else if (log.action_type.includes('DELETE') || log.action_type.includes('REMOVE')) deletes++;
    });

    const createPct = total ? Math.round((creates / total) * 100) : 0;
    const updatePct = total ? Math.round((updates / total) * 100) : 0;
    const deletePct = total ? Math.round((deletes / total) * 100) : 0;

    return { total, creates, updates, deletes, createPct, updatePct, deletePct };
  }, [logs]);

  return (
    <div className="p-6 flex flex-col h-[calc(100vh-64px)] w-full bg-gray-50/30">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-white rounded-xl shadow-sm border border-gray-100">
            <LayoutDashboard className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Audit Log Overview</h1>
            <p className="text-sm font-medium text-gray-500">ติดตามความเคลื่อนไหวและการใช้งานระบบ</p>
          </div>
        </div>
        <button 
          onClick={() => refetch()}
          disabled={loading}
          className="mt-4 md:mt-0 flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 hover:border-primary-300 hover:bg-primary-50 text-gray-700 hover:text-primary-700 transition-all disabled:opacity-50 text-sm font-bold rounded-xl shadow-sm"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Data
        </button>
      </div>

      {/* Dashboard Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Card 1: Total Activities */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary-50 rounded-full blur-3xl opacity-50 group-hover:bg-primary-100 transition-colors"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Activities</p>
              <h2 className="text-4xl font-black text-gray-800 tracking-tight">{metrics.total.toLocaleString()}</h2>
            </div>
            <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-gray-500 relative z-10">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> All systems functioning normally
          </div>
        </div>

        {/* Card 2: Security & Protection */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-50 group-hover:bg-emerald-100 transition-colors"></div>
          <div className="flex justify-between items-start relative z-10">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">System Protected</p>
              <h2 className="text-4xl font-black text-gray-800 tracking-tight">{metrics.creates.toLocaleString()}</h2>
            </div>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <Shield className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs font-medium text-gray-500 relative z-10">
            <span className="text-emerald-600 font-bold">+{metrics.createPct}%</span> New records created safely
          </div>
        </div>

        {/* Card 3: Action Breakdown with SVG Doughnut Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-amber-50 rounded-full blur-3xl opacity-50"></div>
          <div className="flex justify-between items-start relative z-10 mb-6">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Action Breakdown</p>
              <h2 className="text-xl font-bold text-gray-800 tracking-tight">Distribution</h2>
            </div>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          
          <div className="relative z-10 flex items-center justify-between gap-6 mt-1">
            {/* Beautiful SVG Doughnut Chart */}
            <div className="relative w-28 h-28 flex-shrink-0">
              <svg className="w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f3f4f6" strokeWidth="12" />
                
                {/* Create Ring (Emerald) */}
                {metrics.createPct > 0 && (
                  <circle 
                    cx="50" cy="50" r="40" fill="none" 
                    stroke="#34d399" strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${(metrics.createPct / 100) * 251.2} 251.2`}
                    style={{ transformOrigin: '50px 50px' }}
                  />
                )}
                
                {/* Update Ring (Amber) */}
                {metrics.updatePct > 0 && (
                  <circle 
                    cx="50" cy="50" r="40" fill="none" 
                    stroke="#fbbf24" strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${(metrics.updatePct / 100) * 251.2} 251.2`}
                    style={{ transformOrigin: '50px 50px', transform: `rotate(${(metrics.createPct / 100) * 360}deg)` }}
                  />
                )}
                
                {/* Delete Ring (Rose) */}
                {metrics.deletePct > 0 && (
                  <circle 
                    cx="50" cy="50" r="40" fill="none" 
                    stroke="#fb7185" strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={`${(metrics.deletePct / 100) * 251.2} 251.2`}
                    style={{ transformOrigin: '50px 50px', transform: `rotate(${((metrics.createPct + metrics.updatePct) / 100) * 360}deg)` }}
                  />
                )}
              </svg>
              
              {/* Inner Hole Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-gray-800 tracking-tighter leading-none">{metrics.total}</span>
                <span className="text-[8px] uppercase tracking-widest text-gray-400 font-bold mt-0.5">Logs</span>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-col gap-3.5 flex-1">
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"></div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Create</span>
                </div>
                <span className="text-xs font-black text-emerald-500">{metrics.createPct}%</span>
              </div>
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]"></div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Update</span>
                </div>
                <span className="text-xs font-black text-amber-500">{metrics.updatePct}%</span>
              </div>
              <div className="flex items-center justify-between group">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.6)]"></div>
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Delete</span>
                </div>
                <span className="text-xs font-black text-rose-500">{metrics.deletePct}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Table Toolbar */}
        <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row gap-4 bg-gray-50/50">
          <div className="relative md:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search by Computer, User, Ref No..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-sm font-medium transition-all shadow-sm"
            />
          </div>
          
          <div className="flex gap-4 md:ml-auto">
            <div className="relative">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select 
                value={selectedModule}
                onChange={(e) => setSelectedModule(e.target.value)}
                className="pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-sm font-medium appearance-none cursor-pointer shadow-sm transition-all text-gray-700"
              >
                <option value="ALL">All Modules</option>
                {modules.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="relative">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select 
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 text-sm font-medium appearance-none cursor-pointer shadow-sm transition-all text-gray-700"
              >
                <option value="ALL">All Actions</option>
                {actions.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-gray-600 transition-colors" onClick={() => handleSort('action_type')}>
                  <div className="flex items-center justify-start gap-2">STATUS <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-gray-600 transition-colors" onClick={() => handleSort('module_name')}>
                  <div className="flex items-center justify-start gap-2">ITEM <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-gray-600 transition-colors" onClick={() => handleSort('ref_no')}>
                  <div className="flex items-center justify-start gap-2">COMPUTER / REF <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-gray-600 transition-colors" onClick={() => handleSort('performed_by')}>
                  <div className="flex items-center justify-start gap-2">USER <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] cursor-pointer hover:text-gray-600 transition-colors" onClick={() => handleSort('performed_at')}>
                  <div className="flex items-center justify-start gap-2">TIME <ArrowUpDown className="w-3 h-3" /></div>
                </th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50/50">
              {loading && logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <RefreshCw className="w-8 h-8 text-primary-200 animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-gray-400">Loading audit records...</p>
                  </td>
                </tr>
              ) : sortedLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <Box className="w-8 h-8 text-gray-200 mx-auto mb-4" />
                    <p className="text-sm font-bold text-gray-400">No records found matching criteria</p>
                  </td>
                </tr>
              ) : (
                sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50/50 transition-colors group cursor-pointer" onClick={() => setSelectedLog(log)}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${getStatusDot(log.action_type)}`}></div>
                        <span className="text-xs font-bold text-gray-700 uppercase tracking-widest">{log.action_type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-gray-800">{log.module_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md border border-gray-200">
                        {log.ref_no}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-gray-600">{log.performed_by}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-500 font-medium">
                        {formatTimeOnly(log.performed_at)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={(e) => { e.stopPropagation(); setSelectedLog(log); }}
                        className="opacity-0 group-hover:opacity-100 text-[10px] font-bold text-primary-600 uppercase tracking-[0.2em] hover:text-primary-800 transition-all flex items-center justify-end w-full gap-1 bg-primary-50 px-3 py-1.5 rounded-full"
                      >
                        Details <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Unchanged Details & Timeline logic, but expanded to max-w-7xl and adjusted right column width */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" onClick={() => setSelectedLog(null)}></div>
          
          {/* INCREASED WIDTH TO 7XL AS REQUESTED */}
          <div className="relative w-full max-w-7xl max-h-[90vh] bg-white shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200 rounded-2xl overflow-hidden border border-gray-200">
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between bg-gray-50/50 z-10 shrink-0">
              <div className="flex gap-4">
                <div className="mt-1">
                  <div className={`p-3 rounded-xl border bg-white shadow-sm ${getActionColor(selectedLog.action_type)}`}>
                    <FileText className="w-6 h-6" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1.5">
                    <h3 className="text-xl font-black text-gray-900 tracking-tight">{selectedLog.module_name}</h3>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${getActionColor(selectedLog.action_type)}`}>
                      {selectedLog.action_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-5 text-sm text-gray-500 font-medium">
                    <span className="flex items-center gap-2"><Hash className="w-4 h-4 text-gray-400" /> <span className="font-mono text-gray-700 bg-white border border-gray-200 px-1.5 rounded">{selectedLog.ref_no}</span></span>
                    <span className="flex items-center gap-2"><User className="w-4 h-4 text-gray-400" /> {selectedLog.performed_by}</span>
                    <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" /> {formatDate(selectedLog.performed_at)}</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setSelectedLog(null)}
                className="p-2 bg-white border border-gray-200 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors shadow-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Body */}
            <div className="flex-1 overflow-y-auto bg-white p-6 flex flex-col lg:flex-row gap-8">
              
              {/* Left Column: Details & Diff */}
              <div className="flex-1 bg-transparent flex flex-col gap-6">
                <div className="flex items-center gap-2">
                  <Edit className="w-5 h-5 text-gray-400" />
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">เปรียบเทียบข้อมูล (Changes)</h4>
                </div>
                
                {selectedLog.reason && (
                  <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                    <div className="mt-0.5 text-amber-500"><FileText className="w-4 h-4" /></div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-amber-600/70 tracking-widest mb-1">เหตุผล / หมายเหตุ</p>
                      <p className="text-sm text-amber-900">{selectedLog.reason}</p>
                    </div>
                  </div>
                )}

                {(!selectedLog.changes || selectedLog.changes.length === 0) ? (
                  <div className="bg-gray-50/50 border border-gray-200 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center text-gray-400 flex-1">
                    <div className="w-16 h-16 bg-white shadow-sm border border-gray-100 rounded-full flex items-center justify-center mb-4">
                      <Box className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-base font-bold text-gray-600">ไม่มีข้อมูลการเปลี่ยนแปลง</p>
                    <p className="text-sm mt-1 text-gray-400 text-center max-w-sm">รายการนี้ไม่มีการแก้ไขข้อมูลฟิลด์ใดๆ หรือเป็นการสร้างข้อมูลใหม่ที่ไม่มีประวัติเปรียบเทียบ</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {selectedLog.changes.map((change, idx) => (
                      <div key={idx} className="font-mono text-sm border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                        <div className="bg-gray-50/80 px-4 py-2.5 border-b border-gray-200 text-gray-700 flex justify-between items-center">
                          <span className="font-bold font-sans text-sm">{change.field_label || change.field_name}</span>
                          <span className="text-gray-400 text-xs">{change.field_name}</span>
                        </div>
                        <div className="flex flex-col">
                          {change.old_value ? (
                            <div className="flex group bg-[#ffeef0] hover:bg-[#ffdce0] transition-colors text-[#b31d28]">
                              <div className="w-10 flex-shrink-0 border-r border-[#fca1a8] bg-[#ffdce0] text-[#b31d28] flex items-center justify-center select-none text-xs">
                                -
                              </div>
                              <div className="px-4 py-1.5 whitespace-pre-wrap break-all flex-1">{change.old_value}</div>
                            </div>
                          ) : (
                            <div className="flex group bg-[#ffeef0] hover:bg-[#ffdce0] transition-colors text-[#b31d28]">
                              <div className="w-10 flex-shrink-0 border-r border-[#fca1a8] bg-[#ffdce0] text-[#b31d28] flex items-center justify-center select-none text-xs">
                                -
                              </div>
                              <div className="px-4 py-1.5 whitespace-pre-wrap break-all flex-1 italic opacity-50">ไม่มีข้อมูล</div>
                            </div>
                          )}

                          {change.new_value ? (
                            <div className="flex group bg-[#e6ffed] hover:bg-[#cdffd8] transition-colors text-[#22863a]">
                              <div className="w-10 flex-shrink-0 border-r border-[#acf2bd] bg-[#cdffd8] text-[#22863a] flex items-center justify-center select-none text-xs">
                                +
                              </div>
                              <div className="px-4 py-1.5 whitespace-pre-wrap break-all flex-1">{change.new_value}</div>
                            </div>
                          ) : (
                            <div className="flex group bg-[#e6ffed] hover:bg-[#cdffd8] transition-colors text-[#22863a]">
                              <div className="w-10 flex-shrink-0 border-r border-[#acf2bd] bg-[#cdffd8] text-[#22863a] flex items-center justify-center select-none text-xs">
                                +
                              </div>
                              <div className="px-4 py-1.5 whitespace-pre-wrap break-all flex-1 italic opacity-50">ไม่มีข้อมูล</div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: History - WIDENED TO MATCH 7XL */}
              <div className="lg:w-[350px] xl:w-[400px] bg-gray-50/50 p-6 rounded-xl border border-gray-100 flex flex-col shrink-0">
                <div className="flex items-center gap-2 mb-6 border-b border-gray-200 pb-4">
                  <History className="w-5 h-5 text-gray-400" />
                  <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest">ประวัติย้อนหลัง (Timeline)</h4>
                  <span className="ml-auto bg-white border border-gray-200 text-gray-500 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-sm">{historyLogs.length}</span>
                </div>
                
                <div className="flex-1 overflow-y-auto pr-2">
                  <div className="relative border-l-2 border-gray-200 ml-4 space-y-8">
                    {historyLogs.map((hLog) => {
                      const isCurrent = hLog.id === selectedLog.id;
                      return (
                        <div key={hLog.id} className={`relative pl-8 ${isCurrent ? 'opacity-100' : 'opacity-60 hover:opacity-100 transition-opacity cursor-pointer'}`} onClick={() => setSelectedLog(hLog)}>
                          <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${isCurrent ? 'bg-primary-500 ring-4 ring-primary-100' : 'bg-gray-300'}`}></div>
                          
                          <div className={`p-4 rounded-xl border ${isCurrent ? 'bg-white border-primary-200 shadow-md' : 'bg-white/60 border-transparent hover:border-gray-200 hover:bg-white shadow-sm'} transition-all`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md border ${getActionColor(hLog.action_type)}`}>
                                {hLog.action_type}
                              </span>
                              <span className="text-[10px] font-bold text-gray-400">{formatDate(hLog.performed_at)}</span>
                            </div>
                            
                            <p className="text-xs font-medium text-gray-800 flex items-center gap-1.5 mt-2">
                              <User className="w-3 h-3 text-gray-400" />
                              {hLog.performed_by}
                            </p>
                            
                            {hLog.reason && (
                              <p className="text-[11px] text-gray-600 mt-3 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                                <span className="font-bold text-gray-400 uppercase mr-1">เหตุผล:</span>
                                {hLog.reason}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
