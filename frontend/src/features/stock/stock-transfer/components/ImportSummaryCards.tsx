import { TbFileCheck, TbTruck, TbClockHour4 } from 'react-icons/tb';

interface ImportSummaryCardsProps {
  totalDocs: number;
  totalVehicles: number;
  importedDocs: number;
  pendingCount: number;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
}

const ImportSummaryCards = ({
  totalDocs,
  totalVehicles,
  importedDocs,
  pendingCount,
  statusFilter,
  setStatusFilter
}: ImportSummaryCardsProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <button onClick={() => setStatusFilter('all')}
        className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'all' ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100 hover:border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-blue-600" /></div>
          <div><p className="text-xs text-gray-400">เอกสารรับทั้งหมด</p><p className="text-xl font-bold text-gray-900">{totalDocs}</p></div>
        </div>
      </button>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center"><TbTruck className="w-5 h-5 text-purple-600" /></div>
          <div><p className="text-xs text-gray-400">รถที่รับทั้งหมด</p><p className="text-xl font-bold text-gray-900">{totalVehicles} คัน</p></div>
        </div>
      </div>
      <button onClick={() => setStatusFilter('imported')}
        className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'imported' ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100 hover:border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center"><TbFileCheck className="w-5 h-5 text-green-600" /></div>
          <div><p className="text-xs text-gray-400">รับแล้ว</p><p className="text-xl font-bold text-green-600">{importedDocs}</p></div>
        </div>
      </button>
      <button onClick={() => setStatusFilter('pending')}
        className={`bg-white rounded-2xl shadow-sm border-2 p-5 text-left transition-all ${statusFilter === 'pending' ? 'border-accent-400 ring-2 ring-accent-100' : 'border-gray-100 hover:border-gray-200'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center"><TbClockHour4 className="w-5 h-5 text-accent-600" /></div>
          <div><p className="text-xs text-gray-400">รอโอนเข้า</p><p className="text-xl font-bold text-accent-600">{pendingCount}</p></div>
        </div>
      </button>
    </div>
  );
};

export default ImportSummaryCards;
