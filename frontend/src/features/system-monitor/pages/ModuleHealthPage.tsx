import { PageTitle } from '@/components';
import React, { useState, useEffect, useMemo } from 'react';
import { FaArrowLeft, FaLayerGroup } from 'react-icons/fa';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '@/regionAPI/http';
import { logger, SystemLog } from '../../../utils/logger';
import { healthService } from '../services/healthService';
import { MODULE_CONFIGS } from '../configs/moduleConfigs';
import type { AuditEntry } from '../components/AuditTimeline';
import { getAuditLogs as getStockAuditLogs } from '../../stock/utils/auditLogger';
import { getParametersAuditLogs } from '../../parameters/shared/utils/auditLogger';
import { auditActionLogAPI } from '@/regionAPI/audit/audit_action_log/api';
import Swal from 'sweetalert2';
import EndpointTester from '../components/EndpointTester';
import HealthSidebar from '../components/HealthSidebar';
import LabMonitor from '../components/LabMonitor';

const ModuleHealthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Module State
  const [selectedMainModuleId, setSelectedMainModuleId] = useState<string>(
    (location.state as { moduleId?: string })?.moduleId || 'stock'
  );
  const [selectedSubModuleId, setSelectedSubModuleId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'incidents' | 'audits'>('incidents');

  // Logs & State
  const [moduleLogs, setModuleLogs] = useState<SystemLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Log Filters & Selection
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);

  // Current Data
  const currentMainModule = MODULE_CONFIGS.find(m => m.id === selectedMainModuleId) || MODULE_CONFIGS[0];
  const subModules = currentMainModule?.subModules || [];
  const selectedSubModule = subModules.find(s => s.id === selectedSubModuleId) || subModules[0];

  const refreshLogs = async () => {
    setLoading(true);
    const allLogs = await healthService.getLogs();
    
    // 1. Fetch Audit Logs from API (with fallback to localStorage if API fails)
    let allAudit: any[] = [];
    try {
      allAudit = await auditActionLogAPI.getActionLogs({ limit: 500 });
    } catch (e) {
      console.warn('Failed to fetch audit logs from DB, falling back to LocalStorage', e);
      allAudit = [...getStockAuditLogs(), ...getParametersAuditLogs()];
    }

    // 1. Filter Incident Logs
    const filteredIncidents = allLogs.filter(log => {
      const allModuleUrls = (currentMainModule?.subModules || []).flatMap(sub =>
        sub.endpoints.map(ep => ep.url.toLowerCase().replace(/^\//, ''))
      );
      const cleanLogPath = log.path.toLowerCase().replace(/^\//, '');
      const matchesEndpoint = allModuleUrls.some(url => cleanLogPath.includes(url) || url.includes(cleanLogPath));
      const matchesMainModule = cleanLogPath.includes(selectedMainModuleId.toLowerCase());
      const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
      const matchesSearch = searchTerm === '' ||
        log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.path.toLowerCase().includes(searchTerm.toLowerCase());

      return (matchesEndpoint || matchesMainModule) && matchesSeverity && matchesSearch;
    });

    // 2. Filter Audit Logs (Traceability)
    const filteredAudits = allAudit.filter(log => {
      const matchesModule = log.module_name?.toLowerCase().includes(selectedMainModuleId.toLowerCase()) ||
        log.ref_no?.toLowerCase().includes(selectedMainModuleId.toLowerCase());
      const matchesSearch = searchTerm === '' ||
        log.reason?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.performed_by?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesModule && matchesSearch;
    }).map(log => ({
      id: log.log_id,
      timestamp: log.performed_at,
      user: log.performed_by,
      action: log.action_type as any,
      module: log.module_name,
      path: log.ref_no,
      details: log.reason || 'No description provided'
    }));

    setModuleLogs(filteredIncidents);
    setAuditLogs(filteredAudits);

    if (filteredIncidents.length > 0 && !selectedLog) setSelectedLog(filteredIncidents[0] || null);
    setLoading(false);
  };

  useEffect(() => {
    refreshLogs();
    const handleUpdate = () => refreshLogs();
    globalThis.addEventListener('system-log-updated', handleUpdate);
    globalThis.addEventListener('system-audit-updated', handleUpdate);

    let interval: any;
    if (autoRefresh) {
      interval = setInterval(() => refreshLogs(), 15000);
    }

    return () => {
      globalThis.removeEventListener('system-log-updated', handleUpdate);
      globalThis.removeEventListener('system-audit-updated', handleUpdate);
      if (interval) clearInterval(interval);
    };
  }, [searchTerm, autoRefresh, selectedMainModuleId, filterSeverity]);

  // Aggregator Logic
  const aggregatedLogs = useMemo(() => {
    const groupMap = new Map<string, any>();

    moduleLogs.forEach(log => {
      // Normalization ขั้นสูง: ลบช่องว่าง, ปรับตัวเล็ก, และลบ / ท้าย Path
      const cleanPath = (log.path || '').toLowerCase().trim().replace(/\/$/, '');
      const cleanMsg = (log.message || '').toLowerCase().trim().replace(/\s+/g, ' ');
      const cleanStatus = (log.status || '').toString().trim();
      const key = `${cleanPath}|${cleanMsg}|${cleanStatus}`;

      if (groupMap.has(key)) {
        const existing = groupMap.get(key);
        existing.count = (existing.count || 1) + 1;
        if (new Date(log.timestamp).getTime() > new Date(existing.timestamp).getTime()) {
          existing.timestamp = log.timestamp;
        }
      } else {
        groupMap.set(key, { ...log, count: 1 });
      }
    });

    return Array.from(groupMap.values()).sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return timeB - timeA;
    });
  }, [moduleLogs]);

  // Export Logic
  const exportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(moduleLogs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `lab_logs_${selectedMainModuleId}_${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    Swal.fire({
      icon: 'success',
      title: 'Export สำเร็จ!',
      text: 'ดาวน์โหลดไฟล์ JSON เรียบร้อยแล้ว',
      timer: 1500,
      showConfirmButton: false,
      timerProgressBar: true,
      background: '#fff',
    });
  };

  // Performance Metrics
  const performanceStats = useMemo(() => {
    const logsWithLatency = moduleLogs.filter(l => typeof l.latency === 'number');
    if (logsWithLatency.length === 0) return { avg: 0, p95: 0, status: 'N/A', color: 'text-gray-400' };

    const latencies = logsWithLatency.map(l => l.latency as number).sort((a, b) => a - b);
    const avg = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);
    const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0;

    let status = 'Stable';
    let color = 'text-blue-500';
    if (avg < 200) { status = 'Fast'; color = 'text-green-500'; }
    else if (avg > 500) { status = 'Slow'; color = 'text-primary-500'; }
    else if (avg > 1000) { status = 'Critical'; color = 'text-red-500'; }

    return { avg, p95, status, color };
  }, [moduleLogs]);


  // Test Results State
  const [testResults, setTestResults] = useState<Record<string, {
    status: number | string,
    loading: boolean,
    response?: any,
    requestBody?: string
  }>>({});
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);

  const testEndpoint = async (method: string, url: string, id: string, dataStr?: string) => {
    setSearchTerm('');
    let payload = {};
    if (dataStr) {
      try { payload = JSON.parse(dataStr); } catch (e) { console.error(e); alert('JSON Format ไม่ถูกต้อง'); return; }
    }

    setTestResults(prev => ({ ...prev, [id]: { ...prev[id], status: '', loading: true, requestBody: dataStr } }));

    const startTime = performance.now();
    try {
      const testUrl = url.replace(':id', '1');
      let response;
      if (method === 'GET') {
        response = await api.get(testUrl);
      } else {
        response = await api({ method, url: testUrl, data: payload });
      }
      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);

      setTestResults(prev => ({ ...prev, [id]: { status: response.status, loading: false, response: response.data, requestBody: dataStr, latency } }));

      // Log success with latency
      logger.error(`Manual Test Success: ${method} ${url}`, {
        path: url,
        status: response.status,
        severity: 'info',
        latency,
        details: { response: response.data, method, requestData: payload }
      });

      refreshLogs();
    } catch (error: any) {
      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);
      const status = error.status || error.response?.status || 'Error';
      const responseData = error.response?.data || error.message;

      setTestResults(prev => ({ ...prev, [id]: { status, loading: false, response: responseData, requestBody: dataStr, latency } }));

      logger.error(`Manual Test Failed: ${error.message}`, {
        path: url,
        status: status,
        severity: 'error',
        latency,
        details: { response: responseData, method, requestData: payload }
      });
      refreshLogs();
    }
  };

  const getLatestRequestData = (url: string) => {
    const latestLog = moduleLogs.find(l => l.path.includes(url) || l.details?.url?.includes(url));
    if (latestLog?.details?.requestData) {
      const data = latestLog.details.requestData;
      return typeof data === 'string' ? data : JSON.stringify(data, null, 2);
    }
    return null;
  };


  return (
    <div className="min-h-screen bg-[#f8fafc] pb-12 font-sans">
      {/* Header Area */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/system-status')}
              className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-600 transition-all group"
            >
              <FaArrowLeft className="text-sm group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="p-2 bg-primary-500 rounded-xl text-white shadow-lg shadow-primary-200">
              <FaLayerGroup />
            </div>
            <div>
              <PageTitle className="text-lg font-bold text-gray-800">System Health Laboratory</PageTitle>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Diagnostic & Analysis Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4 overflow-hidden">
            <div className="flex bg-gray-100 p-1 rounded-xl">
              <select
                value={selectedMainModuleId}
                onChange={(e) => {
                  setSelectedMainModuleId(e.target.value);
                  setSelectedSubModuleId(null);
                  setSearchTerm('');
                  setFilterSeverity('all');
                  setTestResults({});
                }}
                className="bg-transparent border-none text-sm font-normal text-gray-600 px-4 py-1.5 focus:ring-0 outline-none cursor-pointer"
              >
                {MODULE_CONFIGS.map(module => (
                  <option key={module.id} value={module.id}>
                    {module.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="h-8 w-[1px] bg-gray-200 mx-2" />

            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
              <span className="text-[10px] font-bold text-gray-500 uppercase">Live Pulse</span>
              <button
                type="button"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={`w-8 h-4 rounded-full relative cursor-pointer transition-all ${autoRefresh ? 'bg-green-100' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-all ${autoRefresh ? 'right-0.5 bg-green-500' : 'left-0.5 bg-gray-400'}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          <HealthSidebar 
            subModules={subModules}
            selectedSubModuleId={selectedSubModuleId || (subModules[0]?.id || '')}
            setSelectedSubModuleId={setSelectedSubModuleId}
            healthScore={performanceStats}
          />

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-12">
            {selectedSubModule && (
              <EndpointTester 
                subModuleId={selectedSubModuleId || (subModules[0]?.id || '')}
                subModule={selectedSubModule}
                testResults={testResults}
                expandedEndpoint={expandedEndpoint}
                setExpandedEndpoint={setExpandedEndpoint}
                setSearchTerm={setSearchTerm}
                testEndpoint={testEndpoint}
                getLatestRequestData={getLatestRequestData}
                setTestResults={setTestResults}
              />
            )}

            <LabMonitor 
              viewMode={viewMode}
              setViewMode={setViewMode}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterSeverity={filterSeverity}
              setFilterSeverity={setFilterSeverity}
              aggregatedLogs={aggregatedLogs}
              auditLogs={auditLogs}
              selectedLog={selectedLog}
              setSelectedLog={setSelectedLog}
              loading={loading}
              moduleLogs={moduleLogs}
              refreshLogs={refreshLogs}
              onExport={exportLogs}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModuleHealthPage;

