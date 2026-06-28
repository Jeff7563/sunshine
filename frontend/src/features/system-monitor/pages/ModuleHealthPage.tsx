import { PageTitle, SectionTitle, BodyText } from '@/components';
import React, { useState, useMemo } from 'react';
import { FaArrowLeft, FaLayerGroup, FaChevronRight, FaDatabase, FaIdCard, FaBug, FaSearch, FaSyncAlt, FaFileDownload, FaChevronLeft, FaShieldAlt, FaExclamationCircle, FaFlask, FaUserEdit, FaTrash, FaPlus, FaClock, FaHistory } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '@/regionAPI/http';
import { MODULE_CONFIGS } from '../configs/moduleConfigs';
import { useActionLogs } from '@/regionAPI/audit/audit_action_log/hook';
import { useHealthStatus } from '@/regionAPI/health';

// ─── Types ────────────────────────────────────────────────────────────────────
interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  module: string;
  path: string;
  details: string;
}

// ─── AuditTimeline ────────────────────────────────────────────────────────────
const actionIcon = (a: string) => ({ CREATE:<FaPlus className="text-green-500"/>, UPDATE:<FaUserEdit className="text-blue-500"/>, DELETE:<FaTrash className="text-red-500"/> }[a] ?? <FaClock className="text-gray-500"/>);
const actionColor = (a: string) => ({ CREATE:'bg-green-50 border-green-100 text-green-700', UPDATE:'bg-blue-50 border-blue-100 text-blue-700', DELETE:'bg-red-50 border-red-100 text-red-700' }[a] ?? 'bg-gray-50 border-gray-100 text-gray-700');

const AuditTimeline = ({ entries, loading }: { entries: AuditEntry[]; loading?: boolean }) => {
  if (loading) return <div className="flex flex-col gap-4 p-8 items-center justify-center opacity-40"><FaHistory className="text-3xl animate-spin text-primary-400"/><p className="text-xs font-bold uppercase tracking-widest">Loading Actions...</p></div>;
  if (!entries.length) return <div className="p-16 text-center"><div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-gray-200"><FaUserEdit className="text-2xl text-gray-200"/></div><p className="text-sm font-bold text-gray-400 italic">ไม่พบประวัติการทำรายการในส่วนนี้</p></div>;
  return (
    <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100 animate-fade-in p-6">
      {entries.map(e => (
        <div key={e.id} className="pl-12 relative group">
          <div className={`absolute left-1.5 top-2.5 w-6 h-6 rounded-full border-4 border-white z-10 flex items-center justify-center text-[8px] shadow-sm ${actionColor(e.action).split(' ')[0]}`}>{actionIcon(e.action)}</div>
          <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${actionColor(e.action)}`}>{e.action}</span>
                <span className="text-[10px] font-bold text-gray-800">โดย: {e.user}</span>
              </div>
              <span className="text-[10px] font-bold text-gray-400">{new Date(e.timestamp).toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})} น.</span>
            </div>
            <p className="text-sm font-bold text-gray-700 mb-2">{e.details}</p>
            <span className="text-[9px] font-bold px-2 py-0.5 bg-gray-50 text-gray-400 rounded-lg font-mono">{e.path}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── HealthSidebar ────────────────────────────────────────────────────────────
const HealthSidebar = ({ subModules, selectedSubModuleId, setSelectedSubModuleId }: { subModules: any[]; selectedSubModuleId: string; setSelectedSubModuleId: (id: string) => void }) => {
  const { dbHealth, readerHealth, loading } = useHealthStatus();
  const dot = (ok?: boolean) => ok === true ? 'bg-green-500' : ok === false ? 'bg-red-500' : 'bg-gray-300';
  const lbl = (ok?: boolean) => ok === true ? 'Online' : ok === false ? 'Offline' : 'Checking...';
  return (
    <div className="lg:col-span-3 space-y-8">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50"><SectionTitle as="h3" className="text-sm font-bold text-gray-400 uppercase tracking-widest">โมดูลย่อย (Sub-Modules)</SectionTitle></div>
        <div className="divide-y divide-gray-100">
          {subModules.map(sm => (
            <button key={sm.id} onClick={()=>setSelectedSubModuleId(sm.id)} className={`w-full text-left p-4 flex items-center justify-between transition-all group ${selectedSubModuleId===sm.id?'bg-primary-50 text-primary-600':'hover:bg-gray-50 text-gray-600'}`}>
              <div className="flex items-center gap-3"><div className={`w-2 h-2 rounded-full ${selectedSubModuleId===sm.id?'bg-primary-500 animate-pulse':'bg-gray-300'}`}/><span className="text-sm font-semibold">{sm.name}</span></div>
              <FaChevronRight className={`text-xs transition-transform ${selectedSubModuleId===sm.id?'translate-x-1':'opacity-0 group-hover:opacity-100'}`}/>
            </button>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50"><SectionTitle as="h3" className="text-sm font-bold text-gray-400 uppercase tracking-widest">System Health</SectionTitle></div>
        <div className="divide-y divide-gray-100">
          {[{Icon:FaDatabase,label:'ฐานข้อมูล (DB)',health:dbHealth,ok:dbHealth?!!(dbHealth.postgres&&dbHealth.intra_mysql&&dbHealth.department_mysql):undefined},{Icon:FaIdCard,label:'Thai ID Reader',health:readerHealth,ok:readerHealth?.reachable}].map(({Icon,label,health,ok})=>(
            <div key={label} className="p-4 flex items-center gap-3">
              <Icon className="text-gray-400 text-sm shrink-0"/>
              <div className="flex-1 min-w-0"><p className="text-xs font-semibold text-gray-700 truncate">{label}</p>{health&&<p className="text-[10px] text-gray-400 truncate">{(health as any).message??''}</p>}</div>
              <div className="flex items-center gap-1.5 shrink-0"><div className={`w-2 h-2 rounded-full ${loading?'bg-gray-300 animate-pulse':dot(ok)}`}/><span className="text-[10px] font-bold text-gray-500">{loading?'...':lbl(ok)}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── EndpointTester ───────────────────────────────────────────────────────────
const methodCls = (m: string) => ({ GET:'bg-green-100 text-green-700', POST:'bg-blue-100 text-blue-700', PUT:'bg-primary-100 text-primary-700' }[m] ?? 'bg-red-100 text-red-700');
const statusCls = (s?: number|string) => s===200?'bg-green-50/50 border-green-200 text-green-800':s?'bg-red-50/50 border-red-200 text-red-800':'bg-white border-gray-200 text-gray-400 italic';

const EndpointTester = ({ subModuleId, subModule, testResults, expandedEndpoint, setExpandedEndpoint, setSearchTerm, testEndpoint, getLatestRequestData, setTestResults }: any) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in">
    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
      <div><SectionTitle className="text-xl font-bold text-gray-800">{subModule.name}</SectionTitle><p className="text-sm font-medium text-gray-500 mt-1">{subModule.description}</p></div>
    </div>
    <div className="divide-y divide-gray-100">
      {subModule.endpoints.map((ep: any) => {
        const epId = `${subModuleId}-${ep.method}-${ep.url}`;
        const isExp = expandedEndpoint === epId;
        const result = testResults[epId];
        return (
          <div key={epId} className="transition-all hover:bg-gray-50/30">
            <button type="button" onClick={()=>setExpandedEndpoint(isExp?null:epId)} className="w-full text-left p-4 flex items-center justify-between cursor-pointer focus:outline-none hover:bg-gray-50/50 transition-all bg-transparent border-none">
              <div className="flex items-center gap-4">
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black w-16 text-center ${methodCls(ep.method)}`}>{ep.method}</span>
                <p className="font-mono text-sm font-semibold text-gray-800">{ep.url}</p>
              </div>
              <div className="flex items-center gap-4">
                {result?.status&&<span className={`text-xs font-bold flex items-center gap-1 ${result.status===200?'text-green-600':'text-red-600'}`}>{result.status===200?<FaShieldAlt/>:<FaExclamationCircle/>}{result.status}</span>}
                <div className="flex bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                  <button onClick={e=>{e.stopPropagation();setSearchTerm(ep.url);}} className="p-2 hover:bg-gray-50 text-gray-400 border-r border-gray-100"><FaSearch className="text-[10px]"/></button>
                  <button onClick={e=>{e.stopPropagation();const b=testResults[epId]?.requestBody||(getLatestRequestData(ep.url)||JSON.stringify(ep.sampleData||{},null,2));testEndpoint(ep.method,ep.url,epId,b);}} className="p-2 hover:bg-primary-50 text-primary-500"><FaSyncAlt className={`text-[10px] ${result?.loading?'animate-spin':''}`}/></button>
                </div>
              </div>
            </button>
            {isExp&&(
              <div className="px-6 pb-6 pt-2 bg-gray-50/50 border-t border-gray-100 animate-fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <BodyText as="h5" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Interactive Payload</BodyText>
                    {ep.method==='GET'
                      ? <div className="p-8 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 italic bg-white"><FaSearch className="mb-2 opacity-30"/><p className="text-[10px] font-bold uppercase tracking-widest">No Body Required</p></div>
                      : <textarea value={testResults[epId]?.requestBody??(getLatestRequestData(ep.url)||JSON.stringify(ep.sampleData||{},null,2))} onChange={e=>setTestResults((p:any)=>({...p,[epId]:{...p[epId],requestBody:e.target.value}}))} rows={Math.max(8,(testResults[epId]?.requestBody??(getLatestRequestData(ep.url)||JSON.stringify(ep.sampleData||{},null,2))).split('\n').length)} className="w-full bg-white p-4 rounded-xl border border-gray-200 font-mono text-xs outline-none focus:ring-2 focus:ring-primary-100 focus:border-primary-300 resize-none"/>
                    }
                  </div>
                  <div className="space-y-3">
                    <BodyText as="h5" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Response Diagnostic</BodyText>
                    <div className={`p-4 rounded-xl border min-h-[160px] font-mono text-xs font-bold transition-all ${statusCls(result?.status)}`}>
                      {result?.loading?<div className="flex items-center justify-center h-full py-8"><FaSyncAlt className="animate-spin text-2xl text-primary-400"/></div>
                        :result?.response?<pre className="whitespace-pre-wrap">{JSON.stringify(result.response,null,2)}</pre>
                        :<div className="flex flex-col items-center justify-center h-full py-8 gap-2 opacity-40"><FaFlask className="text-2xl"/><p>Ready to Test</p></div>}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

// ─── LabMonitor ───────────────────────────────────────────────────────────────
const LabMonitor = ({ auditLogs, loading, searchTerm, setSearchTerm, refreshLogs, onExport }: any) => {
  const [page, setPage] = React.useState(1);
  const pageSize = 10;
  React.useEffect(()=>{setPage(1);},[searchTerm]);
  const total = Math.ceil(auditLogs.length / pageSize);
  const paged = auditLogs.slice((page-1)*pageSize, page*pageSize);
  return (
    <div id="audit-logs-section" className="bg-white rounded-3xl border border-gray-200 animate-fade-in shadow-sm">
      <div className="p-6 border-b border-gray-100 bg-gray-900 text-white flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-3xl">
        <div className="flex items-center gap-3"><div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-900/20"><FaBug className="text-xl"/></div><SectionTitle className="text-xl font-bold">Audit Log Monitor</SectionTitle></div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64"><FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs"/><input type="text" placeholder="ค้นหา Log ในแล็บ..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} className="bg-gray-800 border-none text-white text-xs rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none w-full"/></div>
          <button onClick={refreshLogs} className="p-2.5 bg-gray-800 hover:bg-blue-600 text-gray-400 hover:text-white rounded-xl transition-all"><FaSyncAlt className="text-xs"/></button>
          <button onClick={onExport} className="p-2.5 bg-gray-800 hover:bg-blue-600 text-gray-400 hover:text-white rounded-xl transition-all"><FaFileDownload className="text-xs"/></button>
        </div>
      </div>
      <div className="flex flex-col">
        <AuditTimeline entries={paged} loading={loading}/>
        {total>1&&(
          <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between">
            <button disabled={page===1} onClick={()=>setPage(p=>p-1)} className="p-2 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-gray-500"><FaChevronLeft className="text-xs"/></button>
            <div className="flex items-center gap-2"><span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Page</span><span className="text-xs font-black text-gray-800">{page}</span><span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">of</span><span className="text-xs font-black text-gray-800">{total}</span></div>
            <button disabled={page===total} onClick={()=>setPage(p=>p+1)} className="p-2 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-gray-500"><FaChevronLeft className="text-xs rotate-180"/></button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
const ModuleHealthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedMainModuleId, setSelectedMainModuleId] = useState<string>((location.state as { moduleId?: string })?.moduleId || 'stock');
  const [selectedSubModuleId, setSelectedSubModuleId] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [testResults, setTestResults] = useState<Record<string, { status: number | string; loading: boolean; response?: any; requestBody?: string }>>({});
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);

  const currentMainModule = MODULE_CONFIGS.find(m => m.id === selectedMainModuleId) || MODULE_CONFIGS[0];
  const subModules = currentMainModule?.subModules || [];
  const selectedSubModule = subModules.find((s: any) => s.id === selectedSubModuleId) || subModules[0];

  const { data: rawLogs, isLoading: loading, refetch } = useActionLogs(
    { limit: 500 },
    { refetchInterval: autoRefresh ? 15_000 : false },
  );

  const auditLogs = useMemo<AuditEntry[]>(() =>
    (rawLogs ?? [])
      .filter((log: any) => {
        const matchesModule = log.module_name?.toLowerCase().includes(selectedMainModuleId.toLowerCase()) || log.ref_no?.toLowerCase().includes(selectedMainModuleId.toLowerCase());
        const matchesSearch = searchTerm === '' || log.reason?.toLowerCase().includes(searchTerm.toLowerCase()) || log.performed_by?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesModule && matchesSearch;
      })
      .map((log: any) => ({ id: log.log_id, timestamp: log.performed_at, user: log.performed_by, action: log.action_type as AuditEntry['action'], module: log.module_name, path: log.ref_no, details: log.reason || 'No description provided' }))
  , [rawLogs, selectedMainModuleId, searchTerm]);

  const exportLogs = () => {
    const h = ['id','timestamp','user','module','action','path','details'];
    const rows = auditLogs.map(l => h.map(k => `"${(l as any)[k]??''}"`).join(','));
    const blob = new Blob(['﻿'+[h.join(','),...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download=`audit_${selectedMainModuleId}_${Date.now()}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  const testEndpoint = async (method: string, url: string, id: string, dataStr?: string) => {
    let payload = {};
    if (dataStr) { try { payload = JSON.parse(dataStr); } catch { alert('JSON Format ไม่ถูกต้อง'); return; } }
    setTestResults(p => ({ ...p, [id]: { ...p[id], status: '', loading: true, requestBody: dataStr } }));
    const start = performance.now();
    try {
      const res = method === 'GET' ? await api.get(url.replace(':id','1')) : await api({ method, url: url.replace(':id','1'), data: payload });
      setTestResults(p => ({ ...p, [id]: { status: res.status, loading: false, response: res.data, requestBody: dataStr, latency: Math.round(performance.now()-start) } as any }));
    } catch (e: any) {
      setTestResults(p => ({ ...p, [id]: { status: e.response?.status||'Error', loading: false, response: e.response?.data||e.message, requestBody: dataStr, latency: Math.round(performance.now()-start) } as any }));
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-12 font-sans">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={()=>navigate('/system-status')} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all group"><FaArrowLeft className="text-sm group-hover:-translate-x-1 transition-transform"/></button>
            <div className="p-2 bg-primary-500 rounded-xl text-white shadow-lg shadow-primary-200"><FaLayerGroup/></div>
            <div><PageTitle className="text-lg font-bold text-gray-800">System Health Laboratory</PageTitle><p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Diagnostic & Analysis Intelligence</p></div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <select value={selectedMainModuleId} onChange={e=>{setSelectedMainModuleId(e.target.value);setSelectedSubModuleId(null);setSearchTerm('');setTestResults({});}} className="bg-transparent border-none text-sm font-normal text-gray-600 px-4 py-1.5 focus:ring-0 outline-none cursor-pointer">
                {MODULE_CONFIGS.map((m: any) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="h-8 w-[1px] bg-gray-200 mx-2"/>
            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
              <div className={`w-2 h-2 rounded-full ${autoRefresh?'bg-green-500 animate-pulse':'bg-gray-300'}`}/>
              <span className="text-[10px] font-bold text-gray-500 uppercase">Live Pulse</span>
              <button type="button" onClick={()=>setAutoRefresh(!autoRefresh)} className={`w-8 h-4 rounded-full relative cursor-pointer transition-all ${autoRefresh?'bg-green-100':'bg-gray-200'}`}>
                <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all ${autoRefresh?'right-0.5 bg-green-500':'left-0.5 bg-gray-400'}`}/>
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-[1600px] mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <HealthSidebar subModules={subModules} selectedSubModuleId={selectedSubModuleId||(subModules[0]?.id||'')} setSelectedSubModuleId={setSelectedSubModuleId}/>
          <div className="lg:col-span-9 space-y-12">
            {selectedSubModule&&<EndpointTester subModuleId={selectedSubModuleId||(subModules[0]?.id||'')} subModule={selectedSubModule} testResults={testResults} expandedEndpoint={expandedEndpoint} setExpandedEndpoint={setExpandedEndpoint} setSearchTerm={setSearchTerm} testEndpoint={testEndpoint} getLatestRequestData={()=>null} setTestResults={setTestResults}/>}
            <LabMonitor auditLogs={auditLogs} loading={loading} searchTerm={searchTerm} setSearchTerm={setSearchTerm} refreshLogs={refetch} onExport={exportLogs}/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleHealthPage;
