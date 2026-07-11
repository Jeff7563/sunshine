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

const MOCK_ROWS: EmailStatusRow[] = [
  {
    id: 1,
    branch: '12 เต่างอย',
    branch_code: '12',
    time: '09:30',
    deposit_amount: 10000,
    account: '123-4-56789-0',
    sender: 'สมชาย ใจดี',
    payment_date: '2026-07-10',
    machine_code: 'CSH-001',
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    branch_code: '12',
    time: '11:15',
    deposit_amount: 8000,
    account: '123-4-56789-0',
    sender: 'สมชาย ใจดี',
    payment_date: '2026-07-10',
    machine_code: 'CSH-001',
  },
  {
    id: 3,
    branch: '12 เต่างอย',
    branch_code: '12',
    time: '10:45',
    deposit_amount: 15000,
    account: '987-6-54321-0',
    sender: 'วิไล การเงิน',
    payment_date: '2026-07-10',
    machine_code: 'CSH-002',
  },
  {
    id: 4,
    branch: '11 สำนักงานใหญ่',
    branch_code: '11',
    time: '14:20',
    deposit_amount: 9000,
    account: '111-2-33344-5',
    sender: 'ประยุทธ์ รับเงิน',
    payment_date: '2026-07-09',
    machine_code: 'CSH-001',
  },
  {
    id: 5,
    branch: '12 เต่างอย',
    branch_code: '12',
    time: '16:00',
    deposit_amount: 4000,
    account: '123-4-56789-0',
    sender: 'สมชาย ใจดี',
    payment_date: '2026-07-09',
    machine_code: 'CSH-001',
  },
];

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
