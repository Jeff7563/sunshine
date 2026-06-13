import { SectionTitle } from '@/components';
import React from 'react';
import { FaBug, FaSearch, FaTrash, FaSyncAlt, FaShieldAlt, FaFileDownload, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Swal from 'sweetalert2';
import AuditTimeline from './AuditTimeline';
import LogDetailView from './LogDetailView';
import { SystemLog, logger } from '../../../utils/logger';
import { healthService } from '../services/healthService';
import { clearAuditLogs } from '../../stock/utils/auditLogger';

interface LabMonitorProps {
  viewMode: 'incidents' | 'audits';
  setViewMode: (mode: 'incidents' | 'audits') => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterSeverity: string;
  setFilterSeverity: (sev: string) => void;
  aggregatedLogs: any[];
  auditLogs: any[];
  selectedLog: SystemLog | null;
  setSelectedLog: (log: SystemLog | null) => void;
  loading: boolean;
  moduleLogs: SystemLog[];
  refreshLogs: () => void;
  onExport?: () => void;
}

const LabMonitor: React.FC<LabMonitorProps> = ({
  viewMode,
  setViewMode,
  searchTerm,
  setSearchTerm,
  filterSeverity,
  setFilterSeverity,
  aggregatedLogs,
  auditLogs,
  selectedLog,
  setSelectedLog,
  loading,
  moduleLogs,
  refreshLogs,
  onExport
}) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 10;

  // Reset page when switching modes or searching
  React.useEffect(() => {
    setCurrentPage(1);
  }, [viewMode, searchTerm, filterSeverity]);

  const currentData = viewMode === 'audits' ? auditLogs : aggregatedLogs;
  const totalPages = Math.ceil(currentData.length / pageSize);
  const paginatedData = currentData.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  return (
    <div id="incident-logs-section" className="bg-white rounded-3xl border border-gray-200 animate-fade-in shadow-sm">
      {/* Dark Header with Filters */}
      <div className="p-6 border-b border-gray-100 bg-gray-900 text-white flex flex-col md:flex-row justify-between items-center gap-4 rounded-t-3xl">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-500 rounded-2xl shadow-lg shadow-red-500/20">
              <FaBug className="text-xl" />
            </div>
            <SectionTitle className="text-xl font-bold">Diagnostic Monitor</SectionTitle>
          </div>

          <div className="flex bg-gray-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('incidents')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${viewMode === 'incidents' ? 'bg-red-500 text-white shadow-lg shadow-red-900/20' : 'text-gray-400 hover:text-gray-200'}`}
            >
              บันทึกเหตุการณ์
            </button>
            <button
              onClick={() => setViewMode('audits')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${viewMode === 'audits' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-gray-400 hover:text-gray-200'}`}
            >
              บันทึกการตรวจสอบ
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
            <input
              type="text"
              placeholder="ค้นหา Log ในแล็บ..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-gray-800 border-none text-white text-xs rounded-xl pl-9 pr-4 py-2.5 focus:ring-2 focus:ring-red-500 outline-none w-full transition-all"
            />
          </div>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-gray-800 border-none text-white text-xs rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-red-500 outline-none cursor-pointer hover:bg-gray-700 transition-colors"
          >
            <option value="all">ทุกความรุนแรง</option>
            <option value="critical">Critical</option>
            <option value="error">Error</option>
            <option value="warning">Warning</option>
          </select>
          <div className="flex items-center gap-2">
            <button
              onClick={onExport}
              className="p-2.5 bg-gray-800 hover:bg-blue-600 text-gray-400 hover:text-white rounded-xl transition-all"
              title="Export Log เป็น JSON"
            >
              <FaFileDownload className="text-xs" />
            </button>
            <button
              onClick={() => {
              Swal.fire({
                title: 'ยืนยันการล้างข้อมูล?',
                text: `คุณกำลังจะลบประวัติ ${viewMode === 'incidents' ? 'Incident' : 'Audit'} ทั้งหมด`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'ใช่, ลบเลย!',
                cancelButtonText: 'ยกเลิก',
              }).then((result) => {
                if (result.isConfirmed) {
                  if (viewMode === 'incidents') {
                    logger.clear();
                    setSelectedLog(null);
                  } else {
                    clearAuditLogs();
                  }
                  refreshLogs();
                  Swal.fire({ title: 'ลบเรียบร้อย!', icon: 'success', timer: 1000, showConfirmButton: false });
                }
              });
            }}
            className="p-2.5 bg-gray-800 hover:bg-red-500 text-gray-400 hover:text-white rounded-xl transition-all"
          >
            <FaTrash className="text-xs" />
          </button>
        </div>
      </div>
    </div>

      <div className="flex flex-col lg:flex-row border-t border-gray-100">
        {/* Left: List */}
        <div className="lg:w-2/5 border-r border-gray-100 flex flex-col bg-gray-50/30">
          <div className="flex-1">
            {viewMode === 'audits' ? (
              <AuditTimeline entries={paginatedData} loading={loading} />
            ) : (
              <div className="flex-1">
                {(() => {
                  if (loading && currentData.length === 0) {
                    return (
                      <div className="p-20 flex flex-col items-center justify-center gap-4 text-gray-400 animate-fade-in">
                        <FaSyncAlt className="text-3xl animate-spin text-primary-400" />
                        <p className="text-xs font-semibold uppercase tracking-widest">Synchronizing Logs...</p>
                      </div>
                    );
                  }
                  if (currentData.length === 0) {
                    return (
                      <div className="p-16 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <FaShieldAlt className="text-2xl text-gray-300" />
                        </div>
                        <p className="text-sm font-semibold text-gray-400 italic">ไม่พบข้อมูลความผิดพลาดในโมดูลนี้</p>
                      </div>
                    );
                  }
                  return (
                    <div className="divide-y divide-gray-100">
                      {paginatedData.map((log: any) => {
                        let sevClass = 'bg-blue-500 text-white';
                        if (log.severity === 'critical') sevClass = 'bg-red-600 text-white';
                        else if (log.severity === 'error') sevClass = 'bg-primary-500 text-white';
                        else if (log.severity === 'warning') sevClass = 'bg-yellow-400 text-yellow-900';

                        let statusClass = 'bg-primary-100 text-primary-600';
                        if (typeof log.status === 'number') {
                          if (log.status >= 500) statusClass = 'bg-red-100 text-red-600';
                          else if (log.status >= 200 && log.status < 300) statusClass = 'bg-green-100 text-green-600';
                        }

                        return (
                          <button
                            key={log.id}
                            onClick={() => setSelectedLog(log)}
                            className={`w-full text-left p-6 transition-all hover:bg-white flex items-center gap-5 relative ${selectedLog?.id === log.id ? 'bg-white border-l-4 border-red-500 z-10 shadow-sm' : ''}`}
                          >
                            <div className="relative">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 font-black text-sm ${statusClass}`}>
                                {log.status}
                              </div>
                              {log.count > 1 && (
                                <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full animate-bounce shadow-lg shadow-red-200">
                                  x{log.count}
                                </span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start mb-1.5">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${sevClass}`}>
                                    {log.severity}
                                  </span>
                                  <span className="text-xs font-semibold px-2 py-0.5 bg-gray-100 text-gray-400 rounded-lg font-mono truncate max-w-[150px]">
                                    {log.path}
                                  </span>
                                </div>
                                <span className="text-xs font-semibold text-gray-400 shrink-0 ml-2">
                                  {new Date(log.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
                                </span>
                              </div>
                              <p className="text-sm font-semibold text-gray-800 truncate leading-tight">{log.message}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })()}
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

        {/* Right: Detail */}
        <div className="flex-1 p-6 min-w-0 bg-gray-50/50">
          <LogDetailView 
            selectedLog={selectedLog}
            relatedLogs={healthService.getRelatedLogs(selectedLog, moduleLogs)}
            onSelectLog={setSelectedLog}
          />
        </div>
      </div>
    </div>
  );
};

export default LabMonitor;
