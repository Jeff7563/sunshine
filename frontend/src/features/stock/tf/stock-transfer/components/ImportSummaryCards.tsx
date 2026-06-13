import { TbFileCheck, TbBuildingWarehouse, TbClockHour4 } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      <button onClick={() => setStatusFilter('all')}
        className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'all' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'all' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-950 group-hover:text-primary-500'}`}><TbFileCheck size={24} /></div>
          <div>
            <BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] leading-none mb-2">รับทั้งหมด (Total)</BodyText>
            <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'all' ? 'text-primary-600' : 'text-gray-950'}`}>{totalDocs}</BodyText>
          </div>
        </div>
      </button>
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-6 flex items-center gap-4 group">
        <div className="w-12 h-12 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-gray-950 group-hover:text-primary-500 transition-all shadow-inner"><TbBuildingWarehouse size={24} /></div>
        <div>
          <BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">รถที่รับ (Vehicles)</BodyText>
          <BodyText as="p" className="text-2xl font-medium text-gray-950 tracking-tight leading-none">{totalVehicles} <BodyText as="span" className="text-sm font-medium text-gray-300 uppercase tracking-widest ml-1">Units</BodyText></BodyText>
        </div>
      </div>
      <button onClick={() => setStatusFilter('imported')}
        className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'imported' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'imported' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-950 group-hover:text-primary-500'}`}><TbFileCheck size={24} /></div>
          <div>
            <BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">รับแล้ว (Received)</BodyText>
            <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'imported' ? 'text-primary-600' : 'text-gray-950'}`}>{importedDocs}</BodyText>
          </div>
        </div>
      </button>
      <button onClick={() => setStatusFilter('pending')}
        className={`bg-white rounded-[2rem] shadow-sm border-2 p-6 text-left transition-all relative overflow-hidden group ${statusFilter === 'pending' ? 'border-primary-500 shadow-lg shadow-primary-200/20' : 'border-gray-100 hover:border-primary-200'}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-inner ${statusFilter === 'pending' ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-400 group-hover:bg-gray-950 group-hover:text-primary-500'}`}><TbClockHour4 size={24} /></div>
          <div>
            <BodyText as="p" className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2 leading-none">รอโอนเข้า (Pending)</BodyText>
            <BodyText as="p" className={`text-2xl font-medium tracking-tight leading-none ${statusFilter === 'pending' ? 'text-primary-600' : 'text-gray-950'}`}>{pendingCount}</BodyText>
          </div>
        </div>
      </button>
    </div>
  );
};

export default ImportSummaryCards;
