// RegionAPI: Hook layer
// File: qrmc/motorcycle/hook.ts
// Purpose: React state wrappers around the motorcycle API (list w/ pagination + filters).

import { useCallback, useEffect, useMemo, useState } from 'react';
import { motorcycleAPI } from './api';
import type { ApproveStatus, Motorcycle, MotorcycleListParams } from './types';

const PAGE_SIZE = 50;

export const useMotorcycles = (defaultStatus?: string) => {
  const [motorcycles, setMotorcycles] = useState<Motorcycle[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const params = useMemo<MotorcycleListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: searchTerm || undefined,
      sortBy,
      sortDir,
      duplicatesOnly,
      status_motorcycle_approve: defaultStatus,
    }),
    [page, searchTerm, sortBy, sortDir, duplicatesOnly, defaultStatus]
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await motorcycleAPI.listPaged(params);
      setMotorcycles(res.data);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err) {
      console.error('Error fetching motorcycles:', err);
      setError('ไม่สามารถดึงข้อมูลรถจักรยานยนต์ได้');
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSort = useCallback((col: string) => {
    setSortBy((prevBy) => {
      if (prevBy === col) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        return prevBy;
      }
      setSortDir('asc');
      return col;
    });
    setPage(1);
  }, []);

  const hasActiveFilters = Boolean(searchTerm) || duplicatesOnly;

  return {
    motorcycles,
    total,
    totalPages,
    page,
    setPage,
    searchTerm,
    setSearchTerm,
    sortBy,
    sortDir,
    duplicatesOnly,
    setDuplicatesOnly,
    loading,
    error,
    handleSort,
    hasActiveFilters,
    refetch: fetchData,
    PAGE_SIZE,
  };
};

export const useApproveStatuses = () => {
  const [statuses, setStatuses] = useState<ApproveStatus[]>([]);

  useEffect(() => {
    motorcycleAPI
      .getApproveStatuses()
      .then(setStatuses)
      .catch((err) => console.error('Error fetching approve statuses:', err));
  }, []);

  return statuses;
};
