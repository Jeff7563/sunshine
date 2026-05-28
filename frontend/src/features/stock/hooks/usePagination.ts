import { useState, useMemo, useCallback, useEffect } from 'react';

interface UsePaginationOptions {
  initialPageSize?: number;
}

interface UsePaginationResult<T> {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  paginatedItems: T[];
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  resetPage: () => void;
}

export function usePagination<T>(items: T[], options: UsePaginationOptions = {}): UsePaginationResult<T> {
  const { initialPageSize = 10 } = options;
  const [currentPage, setCurrentPage] = useState(1);
  const [size, setSize] = useState(initialPageSize);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const safePage = Math.min(currentPage, totalPages);

  // Auto-correct if currentPage goes out of range
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * size;
    return items.slice(start, start + size);
  }, [items, safePage, size]);

  const setPageSize = useCallback((newSize: number) => {
    setSize(newSize);
    setCurrentPage(1);
  }, []);

  const resetPage = useCallback(() => {
    setCurrentPage(1);
  }, []);

  return {
    currentPage: safePage,
    pageSize: size,
    totalItems,
    totalPages,
    paginatedItems,
    setCurrentPage,
    setPageSize,
    resetPage,
  };
}
