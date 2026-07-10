import { useCallback, useMemo, useState } from 'react';
import type {
  PaymentStatusFilters,
  PaymentStatusRow,
  PaymentStatusSortMode,
  PaymentStatusSummary,
  PaymentStatusState,
  PaymentStatusViewMode,
  PaymentStatusInquiryHistoryItem,
} from '../types';

const EMPTY_FILTERS = (): PaymentStatusFilters => ({
  branchCode: '',
  branchName: '',
  machineCode: '',
  machineName: '',
  dateFrom: '',
  dateTo: '',
});

const MOCK_ROWS: PaymentStatusRow[] = [
  {
    id: 1,
    branch: '12 เต่างอย',
    branch_code: '12',
    brought_forward: 5000,
    cashier_name: 'สมชาย ใจดี',
    received_amount: 12500,
    deposit_amount: 10000,
    time: '09:30',
    balance_carried: 7500,
    payment_date: '2026-07-10',
    machine_code: 'CSH-001',
  },
  {
    id: 2,
    branch: '12 เต่างอย',
    branch_code: '12',
    brought_forward: 7500,
    cashier_name: 'สมชาย ใจดี',
    received_amount: 8200,
    deposit_amount: 8000,
    time: '11:15',
    balance_carried: 7700,
    payment_date: '2026-07-10',
    machine_code: 'CSH-001',
  },
  {
    id: 3,
    branch: '12 เต่างอย',
    branch_code: '12',
    brought_forward: 3000,
    cashier_name: 'วิไล การเงิน',
    received_amount: 15600,
    deposit_amount: 15000,
    time: '10:45',
    balance_carried: 3600,
    payment_date: '2026-07-10',
    machine_code: 'CSH-002',
  },
  {
    id: 4,
    branch: '11 สำนักงานใหญ่',
    branch_code: '11',
    brought_forward: 12000,
    cashier_name: 'ประยุทธ์ รับเงิน',
    received_amount: 9800,
    deposit_amount: 9000,
    time: '14:20',
    balance_carried: 12800,
    payment_date: '2026-07-09',
    machine_code: 'CSH-001',
  },
  {
    id: 5,
    branch: '12 เต่างอย',
    branch_code: '12',
    brought_forward: 7700,
    cashier_name: 'สมชาย ใจดี',
    received_amount: 4300,
    deposit_amount: 4000,
    time: '16:00',
    balance_carried: 8000,
    payment_date: '2026-07-09',
    machine_code: 'CSH-001',
  },
];

const buildSummary = (rows: PaymentStatusRow[]): PaymentStatusSummary =>
  rows.reduce(
    (acc, row) => ({
      brought_forward: acc.brought_forward + row.brought_forward,
      received_amount: acc.received_amount + row.received_amount,
      deposit_amount: acc.deposit_amount + row.deposit_amount,
      balance_carried: acc.balance_carried + row.balance_carried,
    }),
    {
      brought_forward: 0,
      received_amount: 0,
      deposit_amount: 0,
      balance_carried: 0,
    },
  );

const matchesFilters = (row: PaymentStatusRow, filters: PaymentStatusFilters): boolean => {
  if (filters.branchCode && row.branch_code !== filters.branchCode) return false;
  if (filters.machineCode && row.machine_code !== filters.machineCode) return false;
  if (filters.dateFrom && row.payment_date < filters.dateFrom) return false;
  if (filters.dateTo && row.payment_date > filters.dateTo) return false;
  return true;
};

const sortRows = (rows: PaymentStatusRow[], sortMode: PaymentStatusSortMode): PaymentStatusRow[] => {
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

export const usePaymentStatus = () => {
  const [viewMode, setViewMode] = useState<PaymentStatusViewMode>('dashboard');
  const [filters, setFiltersState] = useState<PaymentStatusFilters>(EMPTY_FILTERS);
  const [sortMode, setSortMode] = useState<PaymentStatusSortMode>('date');
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<PaymentStatusRow[]>([]);
  const [summary, setSummary] = useState<PaymentStatusSummary | null>(null);

  const setFilter = useCallback(<K extends keyof PaymentStatusFilters>(
    key: K,
    value: PaymentStatusFilters[K],
  ) => {
    setFiltersState((prev) => ({ ...prev, [key]: value }));
  }, []);

  const setFilters = useCallback((patch: Partial<PaymentStatusFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const runSearch = useCallback(async (nextFilters: PaymentStatusFilters, nextSortMode: PaymentStatusSortMode) => {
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
    async (item: PaymentStatusInquiryHistoryItem) => {
      const nextFilters: PaymentStatusFilters = {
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

  const state: PaymentStatusState = {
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

export type UsePaymentStatusReturn = ReturnType<typeof usePaymentStatus>;
