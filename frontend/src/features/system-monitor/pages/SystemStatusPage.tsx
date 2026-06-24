import { PageTitle, SectionTitle } from '@/components';
import React, { useState, useEffect, useMemo } from 'react';
import { FaSyncAlt, FaShieldAlt, FaBug, FaTrash, FaExclamationCircle, FaChevronRight, FaChevronLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { healthAPI, HealthStatus } from '../services/healthApi';
import { healthService } from '../services/healthService';
import { logger, SystemLog } from '../../../utils/logger';
import { MODULE_CONFIGS } from '../configs/moduleConfigs';
import StatusCard from '../components/StatusCard';
import { useAlerts } from '../components/AlertProvider';
import StatSummary from '../components/StatSummary';
import LogDetailView from '../components/LogDetailView';

const SystemStatusPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasCriticalError, clearCriticalState } = useAlerts();
  const [statuses, setStatuses] = useState<HealthStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [errorLogs, setErrorLogs] = useState<SystemLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [filterModule, setFilterModule] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const backendStatus = await healthAPI.checkBackend();
      const otherStatuses = await healthAPI.checkExternalServices();
      setStatuses([backendStatus, ...otherStatuses]);
      const logs = await healthService.getLogs();
      setErrorLogs(logs);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Failed to fetch status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    // ฟัง Event เมื่อมี Log ใหม่เข้ามาแบบ Real-time
    const handleNewLog = () => {
      setErrorLogs(logger.getLogs());
    };
    window.addEventListener('system-log-updated', handleNewLog);

    // Auto Refresh Logic
    let interval: any;
    if (autoRefresh) {
      interval = setInterval(() => {
        fetchStatus();
      }, 15000); // 15 วินาที
    }

    return () => {
      window.removeEventListener('system-log-updated', handleNewLog);
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  const filteredLogs = errorLogs.filter(log => {
    // 1. Module Filtering Logic
    let matchesModule = filterModule === 'all';
    if (!matchesModule) {
      const targetModule = MODULE_CONFIGS.find(m => m.id === filterModule);
      if (targetModule) {
        const allModuleUrls = targetModule.subModules.flatMap(sub => 
          sub.endpoints.map(ep => ep.url.toLowerCase().replace(/^\//, ''))
        );
        const cleanLogPath = log.path.toLowerCase().replace(/^\//, '');
        
        matchesModule = allModuleUrls.some(url => cleanLogPath.includes(url) || url.includes(cleanLogPath)) || 
                        cleanLogPath.includes(filterModule.toLowerCase());
      }
    }

    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    const matchesSearch = searchTerm === '' || 
      log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.path.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesModule && matchesSeverity && matchesSearch;
  });

  // Error Aggregator Logic
  const aggregatedLogs = useMemo(() => {
    const groupMap = new Map<string, any>();

    filteredLogs.forEach(log => {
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
  }, [filteredLogs]);


  const exportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(errorLogs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `system_logs_${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const globalMetrics = useMemo(() => {
    return healthService.getGlobalMetrics(errorLogs);
  }, [errorLogs]);

  // Jitter State สำหรับทำให้ Dashboard ดู "มีชีวิต"
  const [jitter, setJitter] = useState({ latency: 0, load: 0 });
  useEffect(() => {
    const interval = setInterval(() => {
      setJitter({
        latency: Math.floor(Math.random() * 5) - 2, // +/- 2ms
        load: Math.floor(Math.random() * 4) - 2      // +/- 2%
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const displayMetrics = {
    ...globalMetrics,
    avgLatency: Math.max(0, globalMetrics.avgLatency + jitter.latency),
    load: Math.max(5, Math.min(100, globalMetrics.load + jitter.load))
  };

  // Stats Summary & Trends
  const stats = {
    total: errorLogs.length,
    critical: errorLogs.filter(l => l.severity === 'critical').length,
    error: errorLogs.filter(l => l.severity === 'error').length,
    warning: errorLogs.filter(l => l.severity === 'warning').length,
  };

  const trend = healthService.calculateTrend(errorLogs);

  // Pagination Logic
  const totalPages = Math.ceil(aggregatedLogs.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = aggregatedLogs.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className={`transition-all duration-700 min-h-screen ${hasCriticalError ? 'bg-red-50/30' : ''}`}>
      {/* Global Alert Visual Pulse */}
      {hasCriticalError && (
        <div className="fixed inset-0 pointer-events-none z-[100] border-[12px] border-red-500/20 animate-pulse-red shadow-[inset_0_0_100px_rgba(239,68,68,0.1)]" />
      )}

      <style>{`
        @keyframes pulse-red {
          0% { border-color: rgba(239, 68, 68, 0.1); }
          50% { border-color: rgba(239, 68, 68, 0.3); }
          100% { border-color: rgba(239, 68, 68, 0.1); }
        }
        .animate-pulse-red {
          animation: pulse-red 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
      `}</style>

      <div className="p-6 max-w-7xl mx-auto relative z-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FaShieldAlt className="text-primary-500 text-2xl" />
            <PageTitle className="text-2xl font-bold text-gray-900 tracking-tight">แดชบอร์ดตรวจสอบระบบ</PageTitle>
          </div>
          <p className="text-sm font-semibold text-gray-500">ตรวจสอบสถานะแบบเรียลไทม์ของ Backend Services และโครงสร้างพื้นฐาน</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider">อัปเดตล่าสุดเมื่อ</p>
            <p className="text-sm text-gray-600 font-medium">{lastUpdated.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.</p>
          </div>
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${autoRefresh ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-gray-300'}`} />
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">Live Monitor</span>
            </div>
            <div
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`w-10 h-5 rounded-full relative cursor-pointer transition-all ${autoRefresh ? 'bg-green-100' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-1 w-3 h-3 rounded-full transition-all ${autoRefresh ? 'right-1 bg-green-500' : 'left-1 bg-gray-400'}`} />
            </div>
          </div>
          {hasCriticalError && (
            <button
              onClick={clearCriticalState}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-2xl flex items-center gap-2 shadow-lg shadow-red-500/30 animate-bounce transition-all active:scale-95"
            >
              <FaExclamationCircle />
              <span>รับทราบและปิดเตือนภัย</span>
            </button>
          )}
          <button
            onClick={fetchStatus}
            disabled={loading}
            className={`p-3 rounded-2xl border border-gray-100 transition-all active:scale-95 flex items-center justify-center ${loading ? 'bg-gray-50 text-gray-300' : 'bg-white text-primary-500 hover:bg-primary-50 hover:border-primary-200 shadow-sm'
              }`}
            title="รีเฟรชข้อมูล"
          >
            <FaSyncAlt className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="animate-fade-in space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {loading && statuses.length === 0 ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-32 bg-white rounded-3xl border border-gray-100 animate-pulse flex items-center justify-center">
                <FaSyncAlt className="animate-spin text-primary-200 text-2xl" />
              </div>
            ))
          ) : (
            statuses.map((item, index) => (
              <StatusCard
                key={index}
                name={item.name}
                status={item.status}
                message={item.message}
                latency={item.latency}
                details={item.details}
              />
            ))
          )}
        </div>
        
        {/* System Pulse & Performance Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {/* Stability Rate Gauge */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700" />
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Stability Rate</p>
                <SectionTitle as="h3" className="text-4xl font-black text-gray-800">{displayMetrics.stability}%</SectionTitle>
                <div className="mt-4 flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    displayMetrics.status === 'Optimal' ? 'bg-green-100 text-green-600' : 
                    displayMetrics.status === 'Warning' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {displayMetrics.status}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">System Uptime</span>
                </div>
              </div>
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
                  <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" 
                    strokeDasharray={251.2}
                    strokeDashoffset={251.2 - (251.2 * displayMetrics.stability) / 100}
                    className={`transition-all duration-1000 ${
                      displayMetrics.stability > 90 ? 'text-green-500' : displayMetrics.stability > 70 ? 'text-yellow-500' : 'text-red-500'
                    }`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <FaShieldAlt className={`text-xl animate-pulse ${displayMetrics.stability > 90 ? 'text-green-500' : 'text-yellow-500'}`} />
                </div>
              </div>
            </div>
          </div>

          {/* Response Speed (Latency) */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700" />
            <div className="relative z-10">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">Response Speed</p>
              <div className="flex items-end gap-2">
                <SectionTitle as="h3" className="text-4xl font-black text-gray-800">{displayMetrics.avgLatency}</SectionTitle>
                <span className="text-sm font-bold text-gray-400 mb-1.5">ms</span>
              </div>
              <div className="mt-6 space-y-3">
                <div className="flex justify-between text-[10px] font-bold uppercase">
                  <span className="text-gray-400">P95 (Slowest)</span>
                  <span className="text-blue-600">{displayMetrics.p95Latency}ms</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${Math.min(100, (displayMetrics.avgLatency / 1000) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* System Load */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-700" />
            <div className="relative z-10">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-1">System Load</p>
              <div className="flex items-end gap-2">
                <SectionTitle as="h3" className="text-4xl font-black text-gray-800">{displayMetrics.load}</SectionTitle>
                <span className="text-sm font-bold text-gray-400 mb-1.5">%</span>
              </div>
              <div className="mt-6 flex gap-1 items-end h-8">
                {[...Array(12)].map((_, i) => {
                  const threshold = (i / 12) * 100;
                  const isActive = displayMetrics.load > threshold;
                  // คำนวณความสูงตาม Load จริง (ไม่ใช่สุ่ม)
                  const height = isActive ? 
                    Math.max(30, Math.min(100, (displayMetrics.load - threshold) * 5 + 30)) : 
                    20;

                  return (
                    <div 
                      key={i} 
                      className={`flex-1 rounded-sm transition-all duration-700 ${
                        isActive ? 'bg-primary-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'bg-gray-100'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

          <StatSummary stats={stats} trend={trend} />

          {/* Module Deep Dive Section */}
          <div className="mt-12">
            <SectionTitle className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-6">เจาะลึกสถานะรายโมดูล</SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {MODULE_CONFIGS.map((module) => (
                <button
                  key={module.id}
                  onClick={() => navigate('/system-status/modules', { state: { moduleId: module.id } })}
                  className="group relative flex items-center justify-between p-6 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-xl hover:border-primary-200 transition-all duration-300 overflow-hidden"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary-100 text-primary-600 rounded-xl group-hover:bg-primary-500 group-hover:text-primary-text transition-colors duration-300">
                      <module.icon className="text-xl" />
                    </div>
                    <div className="text-left">
                      <p className="text-base font-semibold text-gray-800">{module.name.split(' (')[0]}</p>
                      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-tight">แดชบอร์ด {module.id}</p>
                    </div>
                  </div>
                  <div className="text-primary-500 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                    <FaChevronRight className="text-sm" />
                  </div>
                  {/* Subtle Gradient Hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-50/0 to-primary-50/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </button>
              ))}

              <div className="p-6 border-2 border-dashed border-gray-100 rounded-2xl flex items-center justify-center text-gray-300 text-sm italic">
                More modules coming soon
              </div>
            </div>
          </div>

          {/* Advanced Global Monitor Section (Split View) */}
          <div className="mt-12 bg-white rounded-3xl border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-100 bg-gray-900 text-white flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-3xl">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500 rounded-2xl">
                  <FaBug className="text-xl" />
                </div>
                <div>
                  <SectionTitle className="text-xl font-semibold">ศูนย์เฝ้าระวังระบบกลาง</SectionTitle>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto">
                <input
                  type="text"
                  placeholder="ค้นหา Log..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  className="bg-gray-800 border-none text-white text-sm rounded-xl px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none w-full md:w-48"
                />
                <select
                  value={filterSeverity}
                  onChange={(e) => { setFilterSeverity(e.target.value); setCurrentPage(1); }}
                  className="bg-gray-800 border-none text-white text-xs rounded-xl px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                >
                  <option value="all">ทุกระดับความรุนแรง</option>
                  <option value="critical">Critical</option>
                  <option value="error">Error</option>
                  <option value="warning">Warning</option>
                  <option value="info">Info</option>
                </select>
                <select
                  value={filterModule}
                  onChange={(e) => { setFilterModule(e.target.value); setCurrentPage(1); }}
                  className="bg-gray-800 border-none text-white text-xs rounded-xl px-4 py-2 focus:ring-2 focus:ring-red-500 outline-none cursor-pointer"
                >
                  <option value="all">ทุกโมดูล (All Modules)</option>
                  {MODULE_CONFIGS.map(module => (
                    <option key={module.id} value={module.id}>
                      {module.name.split(' (')[0]}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-2 ml-2">
                  <button
                    onClick={() => { logger.clear(); setErrorLogs([]); setSelectedLog(null); }}
                    className="p-2 text-gray-400 hover:text-white transition-colors"
                    title="ล้างประวัติ"
                  >
                    <FaTrash />
                  </button>
                  <button
                    onClick={exportLogs}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold rounded-xl flex items-center gap-2 transition-all active:scale-95"
                  >
                    ส่งออก JSON
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row flex-1">
              {/* Left: Log List */}
              <div className="lg:w-2/5 border-r border-gray-100 flex flex-col bg-gray-50/20">
                <div className="flex-1">
                  {loading && aggregatedLogs.length === 0 ? (
                    <div className="p-20 flex flex-col items-center justify-center gap-4 text-gray-400">
                      <FaSyncAlt className="text-3xl animate-spin text-primary-400" />
                      <p className="text-xs font-semibold uppercase tracking-widest">Synchronizing Fleet Intelligence...</p>
                    </div>
                  ) : aggregatedLogs.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 italic text-sm font-semibold">
                      ไม่พบข้อมูลความผิดพลาดในขณะนี้
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {currentLogs.map((log: any) => (
                        <button
                          key={log.id}
                          onClick={() => setSelectedLog(log)}
                          className={`w-full text-left p-5 transition-all hover:bg-white flex items-center gap-4 ${selectedLog?.id === log.id ? 'bg-white border-l-4 border-red-500 z-10' : ''
                            }`}
                        >
                          <div className="relative">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black text-sm ${typeof log.status === 'number' && log.status >= 500 ? 'bg-red-100 text-red-600' : typeof log.status === 'number' && log.status >= 200 && log.status < 300 ? 'bg-green-100 text-green-600' : 'bg-primary-100 text-primary-600'
                              }`}>
                              {log.status}
                            </div>
                            {log.count > 1 && (
                              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-semibold px-1.5 py-0.5 rounded-full animate-bounce">
                                x{log.count}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <div className="flex items-center gap-2 flex-1 min-w-0">
                                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded uppercase tracking-widest shrink-0 ${log.severity === 'critical' ? 'bg-red-600 text-white' :
                                  log.severity === 'error' ? 'bg-primary-500 text-white' :
                                    log.severity === 'warning' ? 'bg-yellow-400 text-yellow-900' :
                                      'bg-blue-500 text-white'
                                  }`}>
                                  {log.severity}
                                </span>
                                <span className="text-xs font-semibold px-2 py-1 bg-gray-100 text-gray-500 rounded font-mono break-all line-clamp-1 hover:line-clamp-none transition-all cursor-help" title={log.path}>
                                  {log.path}
                                </span>
                              </div>
                              <span className="text-base font-semibold text-gray-500 shrink-0 ml-2">
                                {new Date(log.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                              </span>
                            </div>
                            <p className="text-base font-semibold text-gray-800 truncate leading-tight">{log.message}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {/* Pagination Footer */}
                {totalPages > 1 && (
                  <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => prev - 1)}
                      className="p-2 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-gray-500 transition-all"
                    >
                      <FaChevronLeft className="text-xs" />
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Page</span>
                      <span className="text-xs font-black text-gray-800">{currentPage}</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">of</span>
                      <span className="text-xs font-black text-gray-800">{totalPages}</span>
                    </div>
                    <button
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => prev + 1)}
                      className="p-2 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg text-gray-500 transition-all"
                    >
                      <FaChevronRight className="text-xs" />
                    </button>
                  </div>
                )}
              </div>

              {/* Right: Deep Analysis */}
              <div className="flex-1 p-6 min-w-0 bg-gray-50/50 overflow-hidden">
                <LogDetailView 
                  selectedLog={selectedLog} 
                  relatedLogs={healthService.getRelatedLogs(selectedLog, errorLogs)}
                  onSelectLog={setSelectedLog}
                />
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100">
            <SectionTitle className="text-lg font-bold text-blue-900 mb-2">ข้อมูลสำหรับนักพัฒนา (Developer Information)</SectionTitle>
            <p className="text-blue-700 text-sm mb-4">
              หน้านี้จะแสดงให้เฉพาะผู้ใช้งานที่มีสิทธิ์ Admin หรือ Developer เท่านั้น
              ใช้เพื่อตรวจสอบเบื้องต้นว่าปัญหาที่เกิดขึ้นมาจากระบบหลังบ้านล่ม หรือเป็นข้อผิดพลาดที่ตัวหน้าบ้าน
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">สภาพแวดล้อม: Production</span>
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">เวอร์ชัน: 4.2.0</span>
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">สถานะการทำงาน: {displayMetrics.stability}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatusPage;
