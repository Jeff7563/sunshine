import React, { useState, useEffect } from 'react';
import { FaBoxOpen, FaCode, FaCheckCircle, FaExclamationCircle, FaPlay, FaSpinner, FaLightbulb, FaTools, FaChevronRight, FaBug, FaTrash, FaSyncAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { logger, SystemLog } from '../../../utils/logger';
import LoadingSkeleton from '../components/LoadingSkeleton';

interface Endpoint {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  url: string;
  description: string;
  sampleData?: any;
  status?: 'ok' | 'error' | 'none';
}

interface StockModule {
  id: string;
  name: string;
  description: string;
  endpoints: Endpoint[];
}

const STOCK_MODULES: StockModule[] = [
  {
    id: 'receive',
    name: 'รับรถ (Stock Receive)',
    description: 'จัดการการนำรถเข้าสต็อกและใบกำกับภาษี',
    endpoints: [
      { method: 'GET', url: '/stock/receives', description: 'ดึงรายการใบรับรถทั้งหมด' },
      { method: 'POST', url: '/stock/receives', description: 'สร้างใบรับรถใหม่' }
    ]
  },
  {
    id: 'transfer',
    name: 'โอนย้าย (Stock Transfer)',
    description: 'จัดการการโอนรถระหว่างสาขาและคลัง',
    endpoints: [
      { method: 'GET', url: '/stock/transfers', description: 'รายการโอนย้ายทั้งหมด' },
      { method: 'POST', url: '/stock/transfers', description: 'สร้างใบโอนย้าย' }
    ]
  },
  {
    id: 'repair',
    name: 'ซ่อมแซม (Stock Repair)',
    description: 'บันทึกการซ่อมแซมและเปลี่ยนอะไหล่',
    endpoints: [
      { method: 'GET', url: '/stock/repairs', description: 'รายการส่งซ่อมทั้งหมด' }
    ]
  },
  {
    id: 'cost',
    name: 'ต้นทุน (Stock Cost)',
    description: 'จัดการต้นทุนรถและค่าใช้จ่ายเพิ่มเติม',
    endpoints: [
      { method: 'GET', url: '/stock/costs', description: 'ดึงข้อมูลต้นทุนรถ' }
    ]
  },
  {
    id: 'recall',
    name: 'เรียกคืน (Stock Recall)',
    description: 'จัดการรายการเรียกคืนรถจาก HQ',
    endpoints: [
      { method: 'GET', url: '/stock/recalls', description: 'รายการเรียกคืนทั้งหมด' }
    ]
  },
  {
    id: 'vehicle-edit',
    name: 'แก้ไขข้อมูลรถ (Vehicle Edit)',
    description: 'แก้ไขรายละเอียดรถและหมายเลขตัวถัง',
    endpoints: [
      { method: 'GET', url: '/stock/vehicles/:id', description: 'ดึงข้อมูลรายละเอียดรถ' },
      { method: 'PUT', url: '/stock/vehicles/:id', description: 'อัปเดตข้อมูลรถ' }
    ]
  },
  {
    id: 'report',
    name: 'รายงาน (Stock Report)',
    description: 'ระบบรายงานสรุปสต็อกและประวัติต่างๆ',
    endpoints: [
      { method: 'GET', url: '/stock/reports/inventory', description: 'รายงานสินค้าคงเหลือ' }
    ]
  }
];

const StockStatusPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedModule, setSelectedModule] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, {
    status: number | string,
    loading: boolean,
    response?: any,
    requestBody?: any
  }>>({});
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);
  const [stockLogs, setStockLogs] = useState<SystemLog[]>([]);
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Pagination for Stock Logs
  const [currentLogPage, setCurrentLogPage] = useState(1);
  const logsPerPage = 6;

  const refreshLogs = () => {
    setLoading(true);
    setTimeout(() => {
      const allLogs = logger.getLogs();
      const filtered = allLogs.filter(log => {
        const isStock = log.path.includes('/stock');
        const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
        const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.path.toLowerCase().includes(searchTerm.toLowerCase());

        return isStock && matchesSeverity && matchesSearch;
      });
      setStockLogs(filtered);
      if (filtered.length > 0 && !selectedLog) setSelectedLog(filtered[0] || null);
      setLastUpdated(new Date());
      setLoading(false);
    }, 800);
  };

  useEffect(() => {
    refreshLogs();
    const handleNewLog = () => {
      refreshLogs();
    };
    window.addEventListener('system-log-updated', handleNewLog);
    return () => window.removeEventListener('system-log-updated', handleNewLog);
  }, [filterSeverity, searchTerm]);

  // Aggregator Logic for Stock Logs
  const aggregatedStockLogs = stockLogs.reduce((acc: any[], log) => {
    const key = `${log.path}-${log.message}-${log.status}`;
    const existing = acc.find(item => `${item.path}-${item.message}-${item.status}` === key);

    if (existing) {
      existing.count = (existing.count || 1) + 1;
      existing.timestamp = log.timestamp;
    } else {
      acc.push({ ...log, count: 1 });
    }
    return acc;
  }, []).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Pagination Logic for Logs
  const totalLogPages = Math.ceil(aggregatedStockLogs.length / logsPerPage);
  const indexOfLastLog = currentLogPage * logsPerPage;
  const indexOfFirstLog = indexOfLastLog - logsPerPage;
  const currentStockLogs = aggregatedStockLogs.slice(indexOfFirstLog, indexOfLastLog);

  const getSuggestedFix = (log: SystemLog) => {
    if (log.status === 404) return 'ไม่พบ API เส้นนี้ที่ Backend: ตรวจสอบการสะกด URL หรือการลงทะเบียน Route ใน Controller ของ Backend (Check Capitalization)';
    if (log.status === 500) return 'Backend Error: ตรวจสอบ Error Log ที่หลังบ้าน หรือเช็คฟิลด์ที่ส่งไปว่ามีตัวไหนเป็น NULL ที่ Database ไม่รองรับหรือไม่';
    if (log.status === 401 || log.status === 403) return 'สิทธิ์ไม่ถูกต้อง: ตรวจสอบการแนบ Token ใน Header หรือเช็ค Permission ของ User นี้ที่ระบบหลังบ้าน';
    if (log.status === 'Error') return 'Network Error: ตรวจสอบว่า Backend รันอยู่หรือไม่ หรือมีปัญหาเรื่อง CORS';
    return 'แนะนำให้ตรวจสอบโครงสร้างข้อมูลที่ส่งไป (Request Body) ว่าตรงตามที่ API ต้องการหรือไม่';
  };

  const testEndpoint = async (method: string, url: string, id: string, sampleData?: any) => {
    setTestResults(prev => ({ ...prev, [id]: { status: '', loading: true, requestBody: sampleData } }));

    try {
      const testUrl = url.replace(':id', '1');
      let response;

      if (method === 'GET') {
        response = await api.get(testUrl);
      } else {
        response = await api({ method, url: testUrl, data: sampleData || {} });
      }

      setTestResults(prev => ({
        ...prev,
        [id]: { status: response.status, loading: false, response: response.data, requestBody: sampleData }
      }));
    } catch (error: any) {
      setTestResults(prev => ({
        ...prev,
        [id]: { status: error.status || 'Error', loading: false, response: error.response?.data || error.message, requestBody: sampleData }
      }));
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Breadcrumbs Navigation */}
      <nav className="flex items-center gap-2 text-xs font-medium text-gray-400 mb-6 bg-gray-50 p-3 rounded-xl border border-gray-100">
        <button onClick={() => navigate('/dashboard')} className="hover:text-orange-500 transition-colors">หน้าแรก</button>
        <FaChevronRight className="text-[8px]" />
        <button onClick={() => navigate('/system-status')} className="hover:text-orange-500 transition-colors">แดชบอร์ดตรวจสอบระบบ</button>
        <FaChevronRight className="text-[8px]" />
        <span className="text-orange-600 font-bold">เจาะลึกระบบสต็อก (Stock Health)</span>
      </nav>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-orange-500 rounded-2xl">
            <FaBoxOpen className="text-3xl text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
              วิเคราะห์ปัญหาโมดูลสต็อก
              <span className="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded-lg uppercase tracking-widest">Health</span>
            </h1>
            <p className="text-sm font-semibold text-gray-500 mt-1 uppercase tracking-widest">Inventory Diagnostic Intelligence</p>
          </div>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-gray-200 rounded-xl text-base font-semibold text-gray-700 hover:bg-gray-50 hover:border-orange-200 transition-all active:scale-95"
        >
          <FaSyncAlt className="text-orange-500" /> รีเฟรชข้อมูลทั้งหมด
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Module Sidebar/List */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">โมดูลทั้งหมด</h2>
          {STOCK_MODULES.map((mod) => (
            <button
              key={mod.id}
              onClick={() => setSelectedModule(mod.id)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedModule === mod.id
                  ? 'border-orange-500 bg-orange-50 text-orange-900 shadow-md'
                  : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'
                }`}
            >
              <p className="text-base font-semibold">{mod.name}</p>
              <p className="text-xs opacity-70 mt-1">{mod.description}</p>
            </button>
          ))}
        </div>

        {/* Endpoints Display (Swagger Style) */}
        <div className="lg:col-span-3">
          {selectedModule ? (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-fade-in">
              <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {STOCK_MODULES.find(m => m.id === selectedModule)?.name}
                  </h2>
                  <p className="text-sm font-semibold text-gray-500">รายการ API Endpoints ที่ใช้ในโมดูลนี้</p>
                </div>
                <FaCode className="text-gray-300 text-2xl" />
              </div>

              <div className="divide-y divide-gray-100">
                {STOCK_MODULES.find(m => m.id === selectedModule)?.endpoints.map((ep, idx) => {
                  const epId = `${selectedModule}-${idx}`;
                  const isExpanded = expandedEndpoint === epId;
                  const result = testResults[epId];

                  return (
                    <div key={idx} className="border-b border-gray-100 last:border-0">
                      <div className="p-4 hover:bg-gray-50 transition-colors flex items-center gap-4 cursor-pointer" onClick={() => setExpandedEndpoint(isExpanded ? null : epId)}>
                        <div className={`w-20 text-center py-1 rounded font-bold text-xs ${ep.method === 'GET' ? 'bg-green-100 text-green-700' :
                            ep.method === 'POST' ? 'bg-blue-100 text-blue-700' :
                              ep.method === 'PUT' ? 'bg-orange-100 text-orange-700' :
                                'bg-red-100 text-red-700'
                          }`}>
                          {ep.method}
                        </div>
                        <div className="flex-1">
                          <p className="font-mono text-sm text-gray-800">{ep.url}</p>
                          <p className="text-xs text-gray-500">{ep.description}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {result?.loading ? (
                            <FaSpinner className="animate-spin text-orange-500" />
                          ) : result?.status ? (
                            <span className={`text-xs font-bold flex items-center gap-1 ${result.status === 200 ? 'text-green-600' : 'text-red-600'
                              }`}>
                              {result.status === 200 ? <FaCheckCircle /> : <FaExclamationCircle />}
                              {result.status}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400 italic">ยังไม่ได้ทดสอบ</span>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              testEndpoint(ep.method, ep.url, epId, ep.sampleData);
                            }}
                            className="p-2 hover:bg-orange-100 text-orange-600 rounded-lg transition-colors group/btn"
                            title="ทดสอบเรียก API"
                          >
                            <FaPlay className="text-[10px] group-hover/btn:scale-110 transition-transform" />
                          </button>
                        </div>
                      </div>

                      {/* Detail Section (Request/Response) */}
                      {isExpanded && (
                        <div className="px-4 pb-4 pt-2 bg-gray-50 border-t border-gray-100 animate-fade-in">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Request */}
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Request Body</p>
                              <pre className="bg-white p-3 rounded-lg border border-gray-200 text-sm font-semibold font-mono overflow-auto max-h-80">
                                {JSON.stringify(ep.sampleData || {}, null, 2)}
                              </pre>
                            </div>
                            {/* Response */}
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase mb-2">Response Data</p>
                              <pre className={`p-3 rounded-lg border text-sm font-semibold font-mono overflow-auto max-h-80 ${result?.status === 200 ? 'bg-green-50 border-green-100 text-green-800' :
                                  result?.status ? 'bg-red-50 border-red-100 text-red-800' : 'bg-white border-gray-200 text-gray-400'
                                }`}>
                                {result?.response ? JSON.stringify(result.response, null, 2) : '// No response yet'}
                              </pre>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400">
              <FaBoxOpen className="text-6xl mb-4 opacity-20" />
              <p className="text-base font-semibold italic">กรุณาเลือกโมดูลที่ต้องการตรวจสอบจากด้านซ้าย</p>
            </div>
          )}
        </div>
      </div>

      {/* Stock Error Analysis Section (Split View) */}
      <div className="mt-12 bg-white rounded-2xl border border-gray-200 overflow-hidden flex flex-col">
        <div className="p-5 border-b border-gray-100 bg-gray-900 text-white flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500 rounded-2xl">
              <FaBug className="text-2xl text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-white tracking-tight">Stock Error Analysis (Split View)</h1>
              <p className="text-sm font-semibold text-gray-400 uppercase tracking-widest">Inventory Diagnostic Intelligence</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="ค้นหาในสต็อก..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-800 border-none text-white text-sm rounded-xl px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none w-full md:w-48"
            />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="bg-gray-800 border-none text-white text-xs rounded-xl px-4 py-2 focus:ring-2 focus:ring-orange-500 outline-none cursor-pointer"
            >
              <option value="all">ทุกระดับความรุนแรง</option>
              <option value="critical">Critical</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
            <div className="text-right hidden sm:block ml-2">
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider leading-none">อัปเดตล่าสุด</p>
              <p className="text-xs text-gray-300 font-medium">{lastUpdated.toLocaleTimeString('th-TH')} น.</p>
            </div>
            <button
              onClick={refreshLogs}
              disabled={loading}
              className={`p-2 rounded-xl transition-all flex items-center justify-center ${
                loading ? 'text-gray-600' : 'text-gray-400 hover:text-orange-500'
              }`}
              title="รีเฟรชข้อมูล"
            >
              <FaSyncAlt className={loading ? 'animate-spin text-orange-500' : ''} />
            </button>
            <button
              onClick={() => { logger.clear(); setStockLogs([]); setSelectedLog(null); }}
              className="p-2 text-gray-400 hover:text-red-500 transition-colors ml-1"
              title="ลบประวัติ"
            >
              <FaTrash />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-8">
            <LoadingSkeleton />
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row flex-1">
          {/* Left Side: Error List with Pagination */}
          <div className="lg:w-1/3 border-r border-gray-100 flex flex-col bg-gray-50/30">
            <div className="flex-1">
              {stockLogs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400 italic text-sm p-8 text-center font-semibold">
                  ยังไม่พบประวัติข้อผิดพลาดในโมดูลสต็อก
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {currentStockLogs.map((log: any) => (
                    <button
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className={`w-full text-left p-4 transition-all hover:bg-white flex items-center gap-3 ${selectedLog?.id === log.id ? 'bg-white border-l-4 border-red-500' : ''
                        }`}
                    >
                      <div className="relative">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${typeof log.status === 'number' && log.status >= 500 ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                          }`}>
                          <span className="text-[10px] font-bold">{log.status}</span>
                        </div>
                        {log.count > 1 && (
                          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] font-bold px-1 py-0.5 rounded-full animate-bounce">
                            x{log.count}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter ${log.severity === 'critical' ? 'bg-red-600 text-white' :
                              log.severity === 'error' ? 'bg-orange-500 text-white' :
                                log.severity === 'warning' ? 'bg-yellow-400 text-yellow-900' :
                                  'bg-blue-500 text-white'
                            }`}>
                            {log.severity}
                          </span>
                          <p className="text-base font-semibold text-gray-800 truncate">{log.message}</p>
                        </div>
                        <div className="flex items-center justify-between mt-1 gap-2">
                          <span className="text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded break-all line-clamp-1 hover:line-clamp-none cursor-help transition-all flex-1" title={log.path}>
                            {log.path}
                          </span>
                          <span className="text-base font-semibold text-gray-500 shrink-0">
                            {new Date(log.timestamp).toLocaleTimeString('th-TH')} น.
                          </span>
                        </div>
                      </div>
                      <FaChevronRight className={`text-gray-300 text-[10px] transition-transform ${selectedLog?.id === log.id ? 'translate-x-1 text-red-500' : ''}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sub-pagination for logs */}
            {totalLogPages > 1 && (
              <div className="p-3 border-t border-gray-100 bg-white flex justify-center gap-2">
                <button
                  disabled={currentLogPage === 1}
                  onClick={() => setCurrentLogPage(p => p - 1)}
                  className="p-1 text-gray-400 hover:text-orange-500 disabled:opacity-30"
                >
                  <FaChevronRight className="rotate-180 text-xs" />
                </button>
                <span className="text-[10px] font-bold text-gray-500 flex items-center">
                  หน้า {currentLogPage} / {totalLogPages}
                </span>
                <button
                  disabled={currentLogPage === totalLogPages}
                  onClick={() => setCurrentLogPage(p => p + 1)}
                  className="p-1 text-gray-400 hover:text-orange-500 disabled:opacity-30"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>
            )}
          </div>

          {/* Right Side: Detailed Analysis */}
          <div className="lg:w-2/3 p-6 bg-white">
            {selectedLog ? (
              <div className="animate-fade-in space-y-6">
                {/* Error Banner */}
                <div className="flex items-start justify-between gap-4 p-5 rounded-2xl bg-red-50 border border-red-100">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 bg-red-500 text-white rounded-xl">
                      <FaExclamationCircle className="text-lg" />
                    </div>
                    <div>
                      <h4 className="text-base font-semibold text-red-900">{selectedLog.message}</h4>
                      <p className="text-sm font-semibold text-red-700 opacity-60 font-mono mt-0.5">Endpoint: {selectedLog.path}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  {/* Row 1: Raw Data (Compact) */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                        <FaCode /> RAW DATA
                      </h4>
                      <pre className="p-6 bg-gray-900 text-green-400 rounded-3xl text-sm font-semibold font-mono overflow-auto max-h-[600px] leading-relaxed scrollbar-thin scrollbar-thumb-gray-700 whitespace-pre-wrap break-all">
                        {JSON.stringify(selectedLog.details, null, 2).replace(/\\n/g, '\n')}
                      </pre>
                    </div>

                  {/* Row 2: Analysis & Solutions (Side by Side) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100">
                      <h4 className="text-sm font-semibold text-blue-800 uppercase tracking-widest flex items-center gap-2 mb-3">
                        <FaLightbulb /> วิเคราะห์สาเหตุ
                      </h4>
                      <p className="text-sm font-semibold text-blue-900 leading-relaxed">
                        "{getSuggestedFix(selectedLog)}"
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-green-50 border border-green-100">
                      <h4 className="text-sm font-semibold text-green-800 uppercase flex items-center gap-2 mb-2">
                        <FaTools /> แนวทางการแก้ไข
                      </h4>
                      <ul className="text-sm font-semibold text-green-900 space-y-2 list-disc list-inside opacity-80">
                        <li>ตรวจสอบความถูกต้องของฟิลด์ข้อมูลที่ส่งไป</li>
                        <li>ลองกดปุ่ม Play ในส่วน Swagger ด้านบนเพื่อทดสอบอีกครั้ง</li>
                        <li>หากยังพังอยู่ ให้แจ้งทีม Backend ตรวจสอบ Error {selectedLog.status}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300">
                <FaBug className="text-6xl mb-4 opacity-10" />
                <p className="text-base font-semibold">กรุณาเลือกรายการผิดพลาดเพื่อดูบทวิเคราะห์</p>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default StockStatusPage;
