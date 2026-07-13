import { useCallback, useMemo, useState } from 'react';
import type {
  EmailStatusFilters,
  EmailStatusRow,
  EmailStatusSortMode,
  EmailStatusSummary,
  EmailStatusState,
  EmailStatusViewMode,
  EmailStatusInquiryHistoryItem,
} from '../types';

const EMPTY_FILTERS = (): EmailStatusFilters => ({
  branchCode: '',
  branchName: '',
  machineCode: '',
  machineName: '',
  dateFrom: '',
  dateTo: '',
});

// ยังไม่ได้เชื่อมต่อ backend — เว้นว่างไว้ ดีกว่าโชว์ตัวเลขปลอมให้เข้าใจผิดว่าเป็นข้อมูลจริง
const MOCK_ROWS: EmailStatusRow[] = [];

const buildSummary = (rows: EmailStatusRow[]): EmailStatusSummary => ({
  deposit_amount: rows.reduce((sum, row) => sum + row.deposit_amount, 0),
  record_count: rows.length,
});

const matchesFilters = (row: EmailStatusRow, filters: EmailStatusFilters): boolean => {
  if (filters.branchCode && row.branch_code !== filters.branchCode) return false;
  if (filters.machineCode && row.machine_code !== filters.machineCode) return false;
  if (filters.dateFrom && row.payment_date < filters.dateFrom) return false;
  if (filters.dateTo && row.payment_date > filters.dateTo) return false;
  return true;
};

const sortRows = (rows: EmailStatusRow[], sortMode: EmailStatusSortMode): EmailStatusRow[] => {
  const sorted = [...rows];
  if (sortMode === 'machine') {
    sorted.sort((a, b) => {
      const machineCmp = a.machine_code.localeCompare(b.machine_code);
      if (machineCmp !== 0) return machineCmp;
      const dateCmp = a.payment_date.localeCompare(b.payment_date);
      if (dateCmp !== 0) return dateCmp;
      return a.time.localeCompare(b.time);
    });
    return sorted;
  }

  sorted.sort((a, b) => {
    const dateCmp = a.payment_date.localeCompare(b.payment_date);
    if (dateCmp !== 0) return dateCmp;
    const machineCmp = a.machine_code.localeCompare(b.machine_code);
    if (machineCmp !== 0) return machineCmp;
    return a.time.localeCompare(b.time);
  });
  return sorted;
};

interface UseEmailStatusOptions {
  initialViewMode?: EmailStatusViewMode;
  initialFilters?: Partial<EmailStatusFilters>;
}

export const useEmailStatus = (options?: UseEmailStatusOptions) => {
  const [viewMode, setViewMode] = useState<EmailStatusViewMode>(options?.initialViewMode ?? 'dashboard');
  const [filters, setFiltersState] = useState<EmailStatusFilters>(() => ({
    ...EMPTY_FILTERS(),
    ...options?.initialFilters,
  }));
  const [sortMode, setSortMode] = useState<EmailStatusSortMode>('date');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<EmailStatusRow[]>([]);
  const [summary, setSummary] = useState<EmailStatusSummary | null>(null);

  const setFilter = useCallback(<K extends keyof EmailStatusFilters>(
    key: K,
    value: EmailStatusFilters[K],
  ) => {
    setFiltersState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setFilters = useCallback((patch: Partial<EmailStatusFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const runSearch = useCallback(async (nextFilters: EmailStatusFilters, nextSortMode: EmailStatusSortMode) => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 300));
    const filtered = MOCK_ROWS.filter((row) => matchesFilters(row, nextFilters));
    const sorted = sortRows(filtered, nextSortMode);
    setRows(sorted);
    setSummary(sorted.length > 0 ? buildSummary(sorted) : null);
    setHasSearched(true);
    setLoading(false);
  }, []);

  const handleSearch = useCallback(async () => {
    await runSearch(filters, sortMode);
  }, [filters, sortMode, runSearch]);

  const handleReset = useCallback(() => {
    setFiltersState(EMPTY_FILTERS());
    setRows([]);
    setSummary(null);
    setHasSearched(false);
    setSortMode('date');
  }, []);

  const handleNewInquiry = useCallback(() => {
    handleReset();
    setViewMode('inquiry');
  }, [handleReset]);

  const handleViewInquiry = useCallback(
    async (item: EmailStatusInquiryHistoryItem) => {
      const nextFilters: EmailStatusFilters = {
        branchCode: item.branch_code,
        branchName: item.branch_name,
        machineCode: item.machine_code,
        machineName: item.machine_name,
        dateFrom: item.date_from,
        dateTo: item.date_to,
      };
      setFiltersState(nextFilters);
      setViewMode('inquiry');
      await runSearch(nextFilters, sortMode);
    },
    [runSearch, sortMode],
  );

  const handleBackToDashboard = useCallback(() => {
    setViewMode('dashboard');
  }, []);

  const sortedRows = useMemo(() => sortRows(rows, sortMode), [rows, sortMode]);

  const displaySummary = useMemo(
    () => (sortedRows.length > 0 ? buildSummary(sortedRows) : summary),
    [sortedRows, summary],
  );

  const state: EmailStatusState = {
    filters,
    sortMode,
    hasSearched,
    loading,
    rows: sortedRows,
    summary: displaySummary,
  };

  return {
    ...state,
    viewMode,
    setViewMode,
    setFilter,
    setFilters,
    setSortMode,
    handleSearch,
    handleReset,
    handleNewInquiry,
    handleViewInquiry,
    handleBackToDashboard,
  };
};

export type UseEmailStatusReturn = ReturnType<typeof useEmailStatus>;
