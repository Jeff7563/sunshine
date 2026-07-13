import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStStockRecall } from '@/regionAPI/st/st_stock_recall/queries';
import type { RecallHistoryItem } from '@/regionAPI/st/st_stock_recall/types';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import {
  defaultRecallHistoryFilters,
  filterRecallHistoryItems,
  type RecallHistoryFilters,
} from '@/regionAPI/st/st_stock_recall/utils/recallHistoryUtils';
import RecallDashboardView from '../dashboard/RecallDashboardView';

const today = new Date().toISOString().split('T')[0] ?? '';

export default function RecallDashboardContainer({ userName }: { userName: string }) {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { items: recallHistory, requestCancel, fetchItems } = useStStockRecall();
  const rememberPreferences = useRememberPreference('stock.recall.history.remember');

  const [filters, setFilters, resetFilters] = useLocalStorageState<RecallHistoryFilters>(
    'stock.recall.history.filters',
    defaultRecallHistoryFilters(),
    { enabled: rememberPreferences.enabled },
  );
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(15);
  const [modals, setModals] = useState({ void: false });
  const [itemToVoid, setItemToVoid] = useState<string | null>(null);
  const [viewItem, setViewItem] = useState<RecallHistoryItem | null>(null);

  const scopedHistory = useMemo(() => recallHistory, [recallHistory]);

  const filteredHistoryItems = useMemo(
    () => filterRecallHistoryItems(scopedHistory, filters),
    [scopedHistory, filters],
  );

  const totalVehicles = useMemo(
    () => filteredHistoryItems.reduce((sum, item) => sum + (item.total_vehicles || 0), 0),
    [filteredHistoryItems],
  );

  const paginatedHistory = filteredHistoryItems.slice(
    (historyPage - 1) * historyPageSize,
    historyPage * historyPageSize,
  );

  useEffect(() => {
    setHistoryPage(1);
  }, [filters]);

  const handleFilterChange = (changes: Partial<RecallHistoryFilters>) => {
    setFilters((prev) => ({ ...prev, ...changes }));
  };

  const handleResetFilters = () => {
    resetFilters();
  };

  const setModal = (key: 'void', open: boolean) => setModals((prev) => ({ ...prev, [key]: open }));

  const handleVoid = (remark: string) => {
    const targetNo = itemToVoid;
    if (!targetNo) return;
    requestCancel(targetNo, remark, userName);
    setModal('void', false);
    setItemToVoid(null);
  };

  const handleEdit = (item: RecallHistoryItem) => {
    const fullItem = scopedHistory.find((i) => i.id === item.id) || item;
    navigate('/stock/recall', { state: { editItem: fullItem } });
  };

  return (
    <RecallDashboardView
      recallHistory={scopedHistory}
      filteredHistoryItems={filteredHistoryItems}
      paginatedHistory={paginatedHistory}
      totalVehicles={totalVehicles}
      filters={filters}
      rememberPreferences={rememberPreferences}
      historyPage={historyPage}
      setHistoryPage={setHistoryPage}
      historyPageSize={historyPageSize}
      setHistoryPageSize={setHistoryPageSize}
      onFilterChange={handleFilterChange}
      onResetFilters={handleResetFilters}
      fetchItems={fetchItems}
      scrollRef={scrollRef}
      modals={{ void: modals.void }}
      setModal={setModal}
      itemToVoid={itemToVoid}
      setItemToVoid={setItemToVoid}
      viewItem={viewItem}
      setViewItem={setViewItem}
      handleVoid={handleVoid}
      onEdit={handleEdit}
      userName={userName}
      today={today}
    />
  );
}

