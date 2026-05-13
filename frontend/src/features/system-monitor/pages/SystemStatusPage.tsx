import React, { useState, useEffect } from 'react';
import { FaSyncAlt, FaShieldAlt, FaBoxOpen, FaHistory, FaBug, FaTrash, FaExclamationCircle, FaLightbulb, FaTools, FaCode, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import StatusCard from '../components/StatusCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { healthAPI, HealthStatus } from '../services/healthApi';
import { logger, SystemLog } from '../../../utils/logger';

const SystemStatusPage: React.FC = () => {
  const navigate = useNavigate();
  const [statuses, setStatuses] = useState<HealthStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [errorLogs, setErrorLogs] = useState<SystemLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [filterModule, setFilterModule] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const backendStatus = await healthAPI.checkBackend();
      const otherStatuses = await healthAPI.checkExternalServices();
      setStatuses([backendStatus, ...otherStatuses]);
      setErrorLogs(logger.getLogs());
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
    return () => window.removeEventListener('system-log-updated', handleNewLog);
  }, []);

  const filteredLogs = errorLogs.filter(log => {
    const matchesModule = filterModule === 'all' || log.path.includes(`/${filterModule}`);
    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.path.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesModule && matchesSeverity && matchesSearch;
  });

  // Error Aggregator Logic
  const aggregatedLogs = filteredLogs.reduce((acc: any[], log) => {
    const key = `${log.path}-${log.message}-${log.status}`;
    const existing = acc.find(item => `${item.path}-${item.message}-${item.status}` === key);

    if (existing) {
      existing.count = (existing.count || 1) + 1;
      existing.timestamp = log.timestamp; // Update to latest timestamp
    } else {
      acc.push({ ...log, count: 1 });
    }
    return acc;
  }, []).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getSuggestedFix = (log: SystemLog) => {
    if (log.severity === 'critical' && log.status === 'UI_ERROR') return 'UI Crash Detected: ตรวจสอบ Error Boundary Log และเช็คการเข้าถึงตัวแปรแบบ Null';
    if (log.status === 404) return 'ไม่พบ API: ตรวจสอบการสะกด URL หรือการลงทะเบียน Route ที่ Backend';
    if (log.status === 500) return 'Backend Crash: ตรวจสอบ Log หลังบ้าน หรือเช็คการส่งค่า NULL เข้า Database';
    if (log.status === 401) return 'Session Expired: User ต้องทำการ Login ใหม่ หรือ Token หมดอายุ';
    return 'แนะนำให้ตรวจสอบ Request Payload และการเชื่อมต่อ Network';
  };

  const exportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(errorLogs, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `system_logs_${new Date().toISOString()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Stats Summary
  const stats = {
    total: errorLogs.length,
    critical: errorLogs.filter(l => l.severity === 'critical').length,
    error: errorLogs.filter(l => l.severity === 'error').length,
    warning: errorLogs.filter(l => l.severity === 'warning').length,
  };

  // Pagination Logic
  const totalPages = Math.ceil(aggregatedLogs.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = aggregatedLogs.slice(indexOfFirstItem, indexOfLastItem);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <FaShieldAlt className="text-orange-500 text-2xl" />
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">แดชบอร์ดตรวจสอบระบบ</h1>
          </div>
          <p className="text-sm font-semibold text-gray-500">ตรวจสอบสถานะแบบเรียลไทม์ของ Backend Services และโครงสร้างพื้นฐาน</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">อัปเดตล่าสุดเมื่อ</p>
            <p className="text-sm text-gray-600 font-medium">{lastUpdated.toLocaleTimeString('th-TH')} น.</p>
          </div>
          <button
            onClick={fetchStatus}
            disabled={loading}
            className={`p-3 rounded-2xl border border-gray-100 transition-all active:scale-95 flex items-center justify-center ${
              loading ? 'bg-gray-50 text-gray-300' : 'bg-white text-orange-500 hover:bg-orange-50 hover:border-orange-200'
            }`}
            title="รีเฟรชข้อมูล"
          >
            <FaSyncAlt className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className="animate-fade-in space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statuses.map((item, index) => (
              <StatusCard
                key={index}
                name={item.name}
                status={item.status}
                message={item.message}
                latency={item.latency}
                details={item.details}
              />
            ))}
          </div>

          {/* Stats Summary Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Logs ทั้งหมด</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400">
                <FaHistory className="text-xl" />
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-red-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest">Critical</p>
                <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-500">
                <FaExclamationCircle className="text-xl" />
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-orange-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Errors</p>
                <p className="text-2xl font-bold text-orange-600">{stats.error}</p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
                <FaBug className="text-xl" />
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-yellow-100 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold text-yellow-500 uppercase tracking-widest">Warnings</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.warning}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-500">
                <FaLightbulb className="text-xl" />
              </div>
            </div>
          </div>

          {/* Module Deep Dive Section */}
          <div className="mt-12">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-6">เจาะลึกสถานะรายโมดูล</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <button
                onClick={() => navigate('/system-status/stock')}
                className="group relative flex items-center justify-between p-6 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-xl hover:border-orange-200 transition-all duration-300 overflow-hidden"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-100 text-orange-600 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-colors duration-300">
                    <FaBoxOpen className="text-xl" />
                  </div>
                  <div className="text-left">
                    <p className="text-base font-semibold text-gray-800">ระบบสต็อก</p>
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-tight">Stock Management</p>
                  </div>
                </div>
                <div className="text-orange-500 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                  <FaSyncAlt className="text-sm" />
                </div>
                {/* Subtle Gradient Hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-orange-50/0 to-orange-50/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              </button>

              {/* Placeholder for other modules */}
              <div className="p-6 border-2 border-dashed border-gray-100 rounded-2xl flex items-center justify-center text-gray-300 text-sm italic">
                โมดูลอื่น ๆ (Coming Soon)
              </div>
            </div>
          </div>

          {/* Advanced Global Monitor Section (Split View) */}
          <div className="mt-12 bg-white rounded-3xl border border-gray-200 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-100 bg-gray-900 text-white flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500 rounded-2xl">
                  <FaBug className="text-xl" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold">ศูนย์เฝ้าระวังระบบกลาง</h2>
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
                  <option value="stock">สต็อก (Stock)</option>
                  <option value="auth">ล็อกอิน (Auth)</option>
                  <option value="premium">พรีเมียม (Premiums)</option>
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
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-all active:scale-95"
                  >
                    Export JSON
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row flex-1">
              {/* Left: Log List */}
              <div className="lg:w-2/5 border-r border-gray-100 flex flex-col bg-gray-50/20">
                <div className="flex-1">
                  {aggregatedLogs.length === 0 ? (
                    <div className="p-12 text-center text-gray-400 italic text-sm">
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
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-black text-sm ${typeof log.status === 'number' && log.status >= 500 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                              }`}>
                              {log.status}
                            </div>
                            {log.count > 1 && (
                              <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full animate-bounce">
                                x{log.count}
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-widest shrink-0 ${log.severity === 'critical' ? 'bg-red-600 text-white' :
                                    log.severity === 'error' ? 'bg-orange-500 text-white' :
                                      log.severity === 'warning' ? 'bg-yellow-400 text-yellow-900' :
                                        'bg-blue-500 text-white'
                                    }`}>
                                    {log.severity}
                                  </span>
                                  <span className="text-xs font-bold px-2 py-1 bg-gray-100 text-gray-500 rounded font-mono break-all line-clamp-1 hover:line-clamp-none transition-all cursor-help" title={log.path}>
                                    {log.path}
                                  </span>
                                </div>
                                <span className="text-base font-semibold text-gray-500 shrink-0 ml-2">
                                  {new Date(log.timestamp).toLocaleTimeString('th-TH')} น.
                                </span>
                            </div>
                            <p className="text-base font-semibold text-gray-800 truncate leading-tight">{log.message}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {/* Pagination UI */}
                {totalPages > 1 && (
                  <div className="p-4 border-t border-gray-100 bg-white flex justify-center gap-2">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-20"><FaChevronRight className="rotate-180 text-xs" /></button>
                    <span className="text-[10px] font-bold text-gray-500 flex items-center">หน้า {currentPage} / {totalPages}</span>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-20"><FaChevronRight className="text-xs" /></button>
                  </div>
                )}
              </div>

              {/* Right: Deep Analysis */}
              <div className="flex-1 p-8 min-w-0">
                {selectedLog ? (
                  <div className="animate-fade-in space-y-8">
                    <div className="flex items-start justify-between gap-4 p-6 rounded-3xl bg-red-50 border border-red-100">
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-red-500 text-white rounded-2xl">
                          <FaExclamationCircle className="text-xl" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-red-900">{selectedLog.message}</h3>
                          <p className="text-sm font-semibold text-red-700 font-mono mt-1 opacity-70">URL: {selectedLog.path}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-8">
                      {/* Row 1: Raw Data (Compact) */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                          <FaCode /> Raw JSON Data
                        </h4>
                        <div className="relative group">
                          <pre className="p-6 bg-gray-900 text-green-400 rounded-3xl text-sm font-semibold font-mono overflow-auto max-h-[600px] leading-relaxed scrollbar-thin scrollbar-thumb-gray-700 whitespace-pre-wrap break-all">
                            {JSON.stringify(selectedLog.details, null, 2).replace(/\\n/g, '\n')}
                          </pre>
                          <button
                            onClick={() => { navigator.clipboard.writeText(JSON.stringify(selectedLog.details, null, 2)); alert('คัดลอก JSON แล้ว'); }}
                            className="absolute top-4 right-4 p-2 bg-gray-800 text-gray-400 rounded-lg hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Copy
                          </button>
                        </div>
                      </div>

                      {/* Row 2: Analysis & Guidance (Side by Side) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-6 rounded-3xl bg-blue-50 border border-blue-100">
                          <h4 className="text-sm font-semibold text-blue-800 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <FaLightbulb /> บทวิเคราะห์ปัญหา
                          </h4>
                          <p className="text-sm font-semibold text-blue-900 leading-relaxed">
                            "{getSuggestedFix(selectedLog)}"
                          </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-green-50 border border-green-100">
                          <h4 className="text-sm font-semibold text-green-800 uppercase tracking-widest flex items-center gap-2 mb-4">
                            <FaTools /> คำแนะนำสำหรับทีม Dev
                          </h4>
                          <ul className="text-sm font-semibold text-green-900 space-y-3 list-disc list-inside opacity-80">
                            <li>ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตของผู้ใช้งาน</li>
                            <li>เช็คความถูกต้องของ JSON Payload ที่ส่งไปหลังบ้าน</li>
                            <li>ทดสอบการเรียก API เส้นเดียวกันผ่านหน้า Stock Health</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-30">
                    <FaBug className="text-[100px] mb-6" />
                    <p className="text-xl font-bold uppercase tracking-[10px]">Monitor Standby</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-blue-50 rounded-2xl border border-blue-100">
            <h2 className="text-lg font-bold text-blue-900 mb-2">ข้อมูลสำหรับนักพัฒนา (Developer Information)</h2>
            <p className="text-blue-700 text-sm mb-4">
              หน้านี้จะแสดงให้เฉพาะผู้ใช้งานที่มีสิทธิ์ Admin หรือ Developer เท่านั้น
              ใช้เพื่อตรวจสอบเบื้องต้นว่าปัญหาที่เกิดขึ้นมาจากระบบหลังบ้านล่ม หรือเป็นข้อผิดพลาดที่ตัวหน้าบ้าน
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">สภาพแวดล้อม: Production</span>
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">เวอร์ชัน: 1.0.0</span>
              <span className="px-3 py-1 bg-white rounded text-xs font-mono text-blue-600 border border-blue-200">สถานะการทำงาน: 99.9%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemStatusPage;
