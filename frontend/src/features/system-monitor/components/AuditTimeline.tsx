import React from 'react';
import { FaUserEdit, FaTrash, FaPlus, FaClock, FaHistory } from 'react-icons/fa';

export interface AuditEntry {
  id: string;
  timestamp: string;
  user: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  module: string;
  path: string;
  details: string;
}

interface AuditTimelineProps {
  entries: AuditEntry[];
  loading?: boolean;
}

const AuditTimeline: React.FC<AuditTimelineProps> = ({ entries, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col gap-4 p-8 items-center justify-center opacity-40">
        <FaHistory className="text-3xl animate-spin text-primary-400" />
        <p className="text-xs font-bold uppercase tracking-widest">Loading Actions...</p>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="p-16 text-center">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-dashed border-gray-200">
          <FaUserEdit className="text-2xl text-gray-200" />
        </div>
        <p className="text-sm font-bold text-gray-400 italic">ไม่พบประวัติการทำรายการในส่วนนี้</p>
      </div>
    );
  }

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'CREATE': return <FaPlus className="text-green-500" />;
      case 'UPDATE': return <FaUserEdit className="text-blue-500" />;
      case 'DELETE': return <FaTrash className="text-red-500" />;
      default: return <FaClock className="text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'CREATE': return 'bg-green-50 border-green-100 text-green-700';
      case 'UPDATE': return 'bg-blue-50 border-blue-100 text-blue-700';
      case 'DELETE': return 'bg-red-50 border-red-100 text-red-700';
      default: return 'bg-gray-50 border-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100 animate-fade-in p-6">
      {entries.map((entry) => (
        <div key={entry.id} className="pl-12 relative group">
          {/* Action Dot */}
          <div className={`absolute left-1.5 top-2.5 w-6 h-6 rounded-full border-4 border-white transition-all z-10 flex items-center justify-center text-[8px] shadow-sm ${getActionColor(entry.action).split(' ')[0]}`}>
            {getActionIcon(entry.action)}
          </div>

          <div className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${getActionColor(entry.action)}`}>
                  {entry.action}
                </span>
                <span className="text-[10px] font-bold text-gray-800">โดย: {entry.user}</span>
              </div>
              <span className="text-[10px] font-bold text-gray-400">
                {new Date(entry.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })} น.
              </span>
            </div>
            
            <p className="text-sm font-bold text-gray-700 mb-2">{entry.details}</p>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-bold px-2 py-0.5 bg-gray-50 text-gray-400 rounded-lg font-mono">
                {entry.path}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AuditTimeline;
