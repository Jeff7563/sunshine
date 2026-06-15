import { SectionTitle } from '@/components';
import React from 'react';
import { FaBug, FaCopy, FaLightbulb, FaCode, FaClock } from 'react-icons/fa';
import { SystemLog } from '../../../utils/logger';
import { getSuggestedFix, copyLogSummary } from '../utils/diagnosticUtils';
import Swal from 'sweetalert2';

interface LogDetailViewProps {
  selectedLog: SystemLog | null;
  relatedLogs: SystemLog[];
  onSelectLog?: (log: SystemLog) => void;
}

const LogDetailView: React.FC<LogDetailViewProps> = ({ selectedLog, relatedLogs, onSelectLog }) => {
  if (!selectedLog) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-300 opacity-20 border-2 border-dashed border-gray-200 rounded-[40px]">
        <FaBug className="text-[120px] mb-6 animate-pulse" />
        <p className="text-xl font-black uppercase tracking-[15px]">Standby</p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-8 h-full overflow-auto scrollbar-hide animate-fade-in">
      {/* Header Section */}
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold px-3 py-1 bg-gray-100 text-gray-500 rounded-lg font-mono shadow-sm">
              {selectedLog.path}
            </span>
            <SectionTitle as="h4" className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Incident Detail</SectionTitle>
          </div>
          <p className="text-2xl font-semibold text-gray-800 leading-tight">{selectedLog.message}</p>
        </div>
        <button
          onClick={() => copyLogSummary(selectedLog, Swal)}
          className="p-3 bg-white text-gray-400 hover:text-blue-600 hover:shadow-md rounded-2xl transition-all border border-gray-100 shadow-sm"
        >
          <FaCopy className="text-lg" />
        </button>
      </div>

      {/* Suggested Fix Banner */}
      <div className="p-6 bg-red-500/5 border border-red-500/10 rounded-3xl backdrop-blur-sm">
        <p className="text-[10px] font-semibold text-red-500 uppercase mb-2 flex items-center gap-2">
          <FaLightbulb /> Suggested Fix
        </p>
        <p className="text-sm font-semibold text-red-900 leading-relaxed italic">
          "{getSuggestedFix(selectedLog)}"
        </p>
      </div>

      {/* Stack Trace Analysis */}
      <div>
        <p className="text-base font-semibold text-gray-500 uppercase mb-3 flex items-center gap-2">
          <FaCode className="text-blue-500" /> Stack Trace Analysis
        </p>
        <div className="bg-gray-900 rounded-3xl p-6 border border-gray-800 space-y-2 overflow-hidden">
          {selectedLog.details?.stack ? (
            selectedLog.details.stack.split('\n').map((line: string, i: number) => (
              <div
                key={`${line.trim().substring(0, 50)}-${i}`}
                className={`font-mono text-[11px] break-all leading-relaxed ${i === 0 ? 'text-red-400 font-semibold' : 'text-gray-400 opacity-80'
                  }`}
              >
                {line.trim()}
              </div>
            ))
          ) : (
            <p className="text-[10px] italic text-gray-600 uppercase font-semibold">
              No Stack Trace Available
            </p>
          )}
        </div>
      </div>

      {/* Raw JSON Data Analysis */}
      <div>
        <p className="text-base font-semibold text-gray-500 uppercase mb-3 font-semibold">
          Raw JSON Data Analysis
        </p>
        <pre className="bg-[#0d1117] p-8 rounded-[32px] text-[11px] font-mono text-cyan-400 border border-gray-800 whitespace-pre-wrap break-all leading-relaxed scrollbar-thin scrollbar-thumb-gray-800">
          {JSON.stringify(
            {
              ...selectedLog,
              details: selectedLog.details
                ? {
                  ...selectedLog.details,
                  stack:
                    typeof selectedLog.details.stack === 'string'
                      ? selectedLog.details.stack
                        .split('\n')
                        .map((s: string) => s.trim())
                        .filter(Boolean)
                      : selectedLog.details.stack,
                }
                : selectedLog.details,
            },
            null,
            2
          )}
        </pre>
      </div>

      {/* Related Events Timeline */}
      <div>
        <p className="text-base font-semibold text-gray-400 uppercase mb-3 flex items-center gap-2">
          <FaClock className="text-blue-500" /> Related Events (±1m)
        </p>
        <div className="space-y-3 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
          {relatedLogs.slice(0, 10).map((rel: any) => {
            const isSelected = String(rel.id) === String(selectedLog.id);
            return (
              <button
                type="button"
                key={rel.id}
                className="w-full text-left pl-8 relative group cursor-pointer focus:outline-none bg-transparent border-none p-0"
                onClick={() => onSelectLog?.(rel)}
              >
                {/* Dot Indicator */}
                <div
                  className={`absolute left-0.5 top-2 w-5 h-5 rounded-full border-4 border-white transition-all z-10 ${isSelected
                      ? 'bg-red-500 scale-125 shadow-[0_0_10px_rgba(239,68,68,0.4)]'
                      : 'bg-gray-200 group-hover:bg-gray-300'
                    }`}
                />

                {/* Content Card */}
                <div
                  className={`p-4 rounded-2xl text-sm font-semibold transition-all ${isSelected
                      ? 'bg-red-50 text-red-600 border border-red-200 shadow-sm'
                      : 'text-gray-400 hover:bg-gray-50'
                    }`}
                >
                  <div className="flex justify-between items-center">
                    <span className={`truncate pr-2 ${isSelected ? 'text-red-700' : ''}`}>
                      {new Date(rel.timestamp).toLocaleTimeString('th-TH', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      น. — {rel.message}
                    </span>
                    {isSelected && (
                      <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-widest">
                        Current
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default LogDetailView;
