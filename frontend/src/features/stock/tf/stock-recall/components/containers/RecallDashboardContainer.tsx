import { useRef, useState } from 'react';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/hook';
import type { SalesDashboardFilters } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';
import RecallDashboardView from '../dashboard/RecallDashboardView';

const today = new Date().toISOString().split('T')[0] ?? '';

export default function RecallDashboardContainer({ userName }: { userName: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items: recallHistory, requestCancel, fetchItems } = useStStockRecall();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState<{ from: string | null; to: string | null; mode: 'all' | 'custom' }>({
    from: null,
    to: null,
    mode: 'all',
  });
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(10);
  const [modals, setModals] = useState({ void: false });
  const [itemToVoid, setItemToVoid] = useState<string | null>(null);

  const filteredHistoryItems = recallHistory.filter(item => {
    const matchesSearch =
      item.recall_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_branch_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    let matchesDate = true;
    if (dateFilterVal.from) matchesDate = matchesDate && item.recall_date >= dateFilterVal.from;
    if (dateFilterVal.to) matchesDate = matchesDate && item.recall_date <= dateFilterVal.to;
    return matchesSearch && matchesStatus && matchesDate;
  });

  const paginatedHistory = filteredHistoryItems.slice(
    (historyPage - 1) * historyPageSize,
    historyPage * historyPageSize,
  );

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'custom',
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilterVal({ from: null, to: null, mode: 'all' });
  };

  const setModal = (key: 'void', open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const handleVoid = (remark: string) => {
    const targetNo = itemToVoid;
    if (!targetNo) return;
    requestCancel(targetNo, remark, userName);
    setModal('void', false);
    setItemToVoid(null);
  };

  return (
    <RecallDashboardView
      recallHistory={recallHistory}
      filteredHistoryItems={filteredHistoryItems}
      paginatedHistory={paginatedHistory}
      historyPage={historyPage}
      setHistoryPage={setHistoryPage}
      historyPageSize={historyPageSize}
      setHistoryPageSize={setHistoryPageSize}
      searchTerm={searchTerm}
      statusFilter={statusFilter}
      dateFilterVal={dateFilterVal}
      setStatusFilter={setStatusFilter}
      handleFilterChange={handleFilterChange}
      handleResetFilters={handleResetFilters}
      fetchItems={fetchItems}
      scrollRef={scrollRef}
      modals={{ void: modals.void }}
      setModal={setModal}
      itemToVoid={itemToVoid}
      setItemToVoid={setItemToVoid}
      handleVoid={handleVoid}
      userName={userName}
      today={today}
    />
  );
}
