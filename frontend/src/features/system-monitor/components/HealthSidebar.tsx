import { SectionTitle } from '@/components';
import React from 'react';
import { FaChevronRight } from 'react-icons/fa';

interface HealthSidebarProps {
  subModules: any[];
  selectedSubModuleId: string;
  setSelectedSubModuleId: (id: string) => void;
  healthScore: {
    avg: number;
    p95: number;
    status: string;
    color: string;
  };
}

const HealthSidebar: React.FC<HealthSidebarProps> = ({
  subModules,
  selectedSubModuleId,
  setSelectedSubModuleId,
  healthScore
}) => {
  return (
    <div className="lg:col-span-3 space-y-8">
      {/* Sub-module List */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50">
          <SectionTitle as="h3" className="text-sm font-bold text-gray-400 uppercase tracking-widest">โมดูลย่อย (Sub-Modules)</SectionTitle>
        </div>
        <div className="divide-y divide-gray-100">
          {subModules.map(sm => (
            <button
              key={sm.id}
              onClick={() => setSelectedSubModuleId(sm.id)}
              className={`w-full text-left p-4 flex items-center justify-between transition-all group ${selectedSubModuleId === sm.id ? 'bg-primary-50 text-primary-600' : 'hover:bg-gray-50 text-gray-600'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${selectedSubModuleId === sm.id ? 'bg-primary-500 animate-pulse' : 'bg-gray-300'}`} />
                <span className="text-sm font-semibold">{sm.name}</span>
              </div>
              <FaChevronRight className={`text-xs transition-transform ${selectedSubModuleId === sm.id ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
            </button>
          ))}
        </div>
      </div>

      {/* Stability Rate Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
        <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110 ${healthScore.color.replace('text-', 'bg-')}`} />
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Stability Rate</p>
        <div className="flex items-baseline gap-2">
          <p className={`text-4xl font-black ${healthScore.color}`}>{healthScore.avg}%</p>
          <span className="text-xs font-bold text-gray-400">UPTIME</span>
        </div>
        <div className="mt-4 flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${healthScore.status === 'Excellent' ? 'bg-green-100 text-green-600' : 'bg-primary-100 text-primary-600'}`}>
            {healthScore.status}
          </span>
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full transition-all duration-1000 ${healthScore.color.replace('text-', 'bg-')}`} style={{ width: `${healthScore.avg}%` }} />
          </div>
        </div>
        <div className="flex justify-between items-center pt-2 border-t border-gray-50 mt-4">
          <span className="text-[10px] font-bold text-gray-400 uppercase">P95 (Slowest)</span>
          <span className="text-xs font-bold text-gray-600">{healthScore.p95}ms</span>
        </div>
      </div>
    </div>
  );
};

export default HealthSidebar;
