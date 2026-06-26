import React from 'react';
import { TbHistory, TbSearch, TbFilter } from 'react-icons/tb';
import { DashboardMainTable } from '@/components';
import { BodyText } from '@/components/data-display/Typography';
import DatePicker from '@/components/forms/DatePicker';

interface TransferHistoryTabProps {
  transferHistory: any[];
  filteredHistory: any[];
  historyFilterType: 'all' | 'warehouse' | 'branch';
  setHistoryFilterType: (value: 'all' | 'warehouse' | 'branch') => void;
  historySearchQuery: string;
  setHistorySearchQuery: (value: string) => void;
  historyDateFrom: string | null;
  setHistoryDateFrom: (value: string | null) => void;
  historyDateTo: string | null;
  setHistoryDateTo: (value: string | null) => void;
  historyShowAdvanced: boolean;
  setHistoryShowAdvanced: (value: boolean) => void;
}

const TransferHistoryTab: React.FC<TransferHistoryTabProps> = ({
  transferHistory,
  filteredHistory,
  historyFilterType,
  setHistoryFilterType,
  historySearchQuery,
  setHistorySearchQuery,
  historyDateFrom,
  setHistoryDateFrom,
  historyDateTo,
  setHistoryDateTo,
  historyShowAdvanced,
  setHistoryShowAdvanced
}) => {
  let activeCount = 0;
  if (historyFilterType !== 'all') activeCount++;
  if (historyDateFrom) activeCount++;
  if (historyDateTo) activeCount++;

  const handleResetFilters = () => {
    setHistorySearchQuery('');
    setHistoryDateFrom(null);
    setHistoryDateTo(null);
    setHistoryFilterType('all');
  };

  const columns = [
    {
      id: 'transfer_date',
      header: 'วันที่โอน',
      accessor: (item: any) => <BodyText className="text-sm font-medium text-gray-700">{item.transfer_date}</BodyText>
    },
    {
      id: 'transfer_no',
      header: 'เลขที่เอกสาร',
      accessor: (item: any) => <BodyText className="text-sm font-semibold text-gray-800">{item.transfer_no}</BodyText>
    },
    {
      id: 'type',
      header: 'ประเภทการโอน',
      accessor: (item: any) => (
        <BodyText as="span" className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase border ${
          item.type === 'branch' 
            ? 'bg-blue-50 text-blue-600 border-blue-100' 
            : 'bg-purple-50 text-purple-600 border-purple-100'
        }`}>
          {item.type === 'branch' ? 'โอนต่างสาขา' : 'โอนย้ายคลัง'}
        </BodyText>
      )
    },
    {
      id: 'from',
      header: 'ต้นทาง',
      accessor: (item: any) => <BodyText className="text-sm font-medium text-gray-600">{item.from}</BodyText>
    },
    {
      id: 'to',
      header: 'ปลายทาง',
      accessor: (item: any) => <BodyText className="text-sm font-semibold text-gray-800">{item.to}</BodyText>
    },
    {
      id: 'user',
      header: 'ผู้ทำรายการ',
      accessor: (item: any) => <BodyText className="text-sm font-normal text-gray-400 italic">{item.user}</BodyText>
    }
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-col gap-2 shadow-sm">
        <div className="w-full flex flex-col lg:flex-row gap-2 items-center">
          {/* Search Field */}
          <div className="flex-1 relative w-full">
            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={historySearchQuery}
              onChange={(e) => setHistorySearchQuery(e.target.value)}
              placeholder="ค้นหาเลขที่เอกสาร, คลังต้นทาง, คลังปลายทาง..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-normal focus:bg-white focus:border-slate-400 outline-none transition-all placeholder:text-slate-400 text-gray-800"
            />
          </div>

          {/* Date Pickers and Funnel Button */}
          <div className="flex items-center gap-2 w-full lg:w-auto overflow-visible flex-wrap justify-end">
            <div className="w-[140px] shrink-0">
              <DatePicker 
                value={historyDateFrom || ''} 
                onChange={(v) => setHistoryDateFrom(v || null)} 
                placeholder="จากวันที่" 
              />
            </div>
            <div className="w-[140px] shrink-0">
              <DatePicker 
                value={historyDateTo || ''} 
                onChange={(v) => setHistoryDateTo(v || null)} 
                placeholder="ถึงวันที่" 
              />
            </div>
            <button
              type="button"
              onClick={() => setHistoryShowAdvanced(!historyShowAdvanced)}
              className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-bold border transition-colors cursor-pointer ${
                historyShowAdvanced
                  ? 'bg-slate-950 border-slate-950 text-white hover:bg-slate-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <TbFilter size={18} />
              <BodyText as="span" className={`font-semibold text-xs ${historyShowAdvanced ? 'text-white' : 'text-slate-700'}`}>
                ตัวกรองเพิ่มเติม
              </BodyText>
              {activeCount > 0 && (
                <span className="bg-primary-500 text-primary-text text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold ml-1">
                  {activeCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Advanced Filters */}
        {historyShowAdvanced && (
          <div className="border-t border-slate-100 pt-3 pb-1 px-1 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <BodyText as="span" className="text-xs font-semibold text-slate-500">
                ประเภทการโอนย้าย:
              </BodyText>
              <div className="flex bg-slate-100 p-1 rounded-xl gap-1 border border-slate-200">
                {[
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'warehouse', label: 'โอนย้ายคลัง' },
                  { id: 'branch', label: 'โอนต่างสาขา' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHistoryFilterType(item.id as any)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      historyFilterType === item.id 
                        ? 'bg-slate-950 text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <BodyText as="span" className={historyFilterType === item.id ? 'text-white font-semibold text-xs' : 'text-slate-500 font-semibold text-xs'}>
                      {item.label}
                    </BodyText>
                  </button>
                ))}
              </div>
            </div>

            {/* Reset Filters Link */}
            {(historySearchQuery || historyDateFrom || historyDateTo || historyFilterType !== 'all') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-bold text-slate-400 hover:text-red-500 underline transition-colors cursor-pointer"
              >
                ล้างทั้งหมด
              </button>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <DashboardMainTable
        title="ประวัติการโอนย้าย (Transfer History)"
        icon={TbHistory}
        isWhiteHeader={true}
        columns={columns}
        data={filteredHistory}
        emptyMessage={
          transferHistory.length === 0 
            ? 'ไม่มีประวัติการโอนย้ายสำหรับรถคันนี้' 
            : 'ไม่พบประวัติการโอนย้ายที่ตรงกับตัวกรอง'
        }
        containerClassName="border border-slate-200 rounded-xl shadow-sm bg-white"
      />
    </div>
  );
};

export default TransferHistoryTab;
