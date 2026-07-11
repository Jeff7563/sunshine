// RegionAPI: Hook layer
// File: qrmc/motorcycle/hook.ts
// Purpose: React Query wrappers around the motorcycle API (list w/ pagination + filters).

import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motorcycleAPI } from './api';
import type { MotorcycleListParams } from './types';

const PAGE_SIZE = 50;

export const useMotorcycles = (defaultStatus?: string) => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);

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

  const query = useQuery({
    queryKey: ['motorcycles', params],
    queryFn: () => motorcycleAPI.listPaged(params),
  });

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
    motorcycles: query.data?.data ?? [],
    total: query.data?.total ?? 0,
    totalPages: query.data?.total_pages ?? 0,
    page,
    setPage,
    searchTerm,
    setSearchTerm,
    sortBy,
    sortDir,
    duplicatesOnly,
    setDuplicatesOnly,
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลรถจักรยานยนต์ได้' : null,
    handleSort,
    hasActiveFilters,
    refetch: query.refetch,
    PAGE_SIZE,
  };
};

export const useApproveStatuses = () => {
  const query = useQuery({
    queryKey: ['motorcycleApproveStatuses'],
    queryFn: () => motorcycleAPI.getApproveStatuses(),
  });

  return query.data ?? [];
};
