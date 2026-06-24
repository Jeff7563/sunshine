import { FaHistory, FaExclamationCircle, FaBug, FaLightbulb, FaArrowUp, FaArrowDown, FaMinus } from 'react-icons/fa';

interface StatSummaryProps {
  stats: {
    total: number;
    critical: number;
    error: number;
    warning: number;
  };
  trend: {
    status: 'up' | 'down' | 'stable';
    percent: number;
  };
}

const StatSummary: React.FC<StatSummaryProps> = ({ stats, trend }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
      <div className="bg-white p-5 rounded-2xl border border-gray-100 flex items-center justify-between group hover:border-blue-200 transition-all">
        <div>
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Logs ทั้งหมด</p>
          <div className="flex items-baseline gap-2">
            <p className="text-2xl font-semibold text-gray-800">{stats.total}</p>
            <span className="text-[10px] font-semibold text-blue-500 bg-blue-50 px-1 rounded flex items-center gap-0.5">
              {trend.status === 'up' ? <FaArrowUp /> : trend.status === 'down' ? <FaArrowDown /> : <FaMinus />} {trend.percent}%
            </span>
          </div>
        </div>
        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
          <FaHistory className="text-xl" />
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-red-100 flex items-center justify-between group hover:bg-red-50 transition-all">
        <div>
          <p className="text-[10px] font-semibold text-red-400 uppercase tracking-widest">Critical</p>
          <p className="text-2xl font-semibold text-red-600">{stats.critical}</p>
        </div>
        <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-500 group-hover:bg-red-600 group-hover:text-white transition-all">
          <FaExclamationCircle className="text-xl" />
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-primary-100 flex items-center justify-between group hover:bg-primary-50 transition-all">
        <div>
          <p className="text-[10px] font-semibold text-primary-400 uppercase tracking-widest">Errors</p>
          <p className="text-2xl font-semibold text-primary-600">{stats.error}</p>
        </div>
        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 group-hover:bg-primary-600 group-hover:text-primary-text transition-all">
          <FaBug className="text-xl" />
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-yellow-100 flex items-center justify-between group hover:bg-yellow-50 transition-all">
        <div>
          <p className="text-[10px] font-semibold text-yellow-500 uppercase tracking-widest">Warnings</p>
          <p className="text-2xl font-semibold text-yellow-600">{stats.warning}</p>
        </div>
        <div className="w-12 h-12 bg-yellow-50 rounded-2xl flex items-center justify-center text-yellow-500 group-hover:bg-yellow-600 group-hover:text-white transition-all">
          <FaLightbulb className="text-xl" />
        </div>
      </div>
    </div>
  );
};

export default StatSummary;
