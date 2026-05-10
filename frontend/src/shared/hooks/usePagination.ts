import { useState, useMemo, useEffect } from 'react';

interface UsePaginationOptions<T> {
  items: T[];
  pageSize?: number;
  resetDeps?: unknown[];
}

interface UsePaginationReturn<T> {
  currentPage: number;
  totalPages: number;
  pagedItems: T[];
  totalItems: number;
  startItem: number;
  endItem: number;
  setCurrentPage: (page: number) => void;
  goNext: () => void;
  goPrev: () => void;
  pageNumbers: number[];
  pageSize?: number;
}

export function usePagination<T>({
  items,
  pageSize = 10,
  resetDeps = [],
}: UsePaginationOptions<T>): UsePaginationReturn<T> {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(items.length / pageSize)),
    [items.length, pageSize]
  );

  const safePage = Math.min(currentPage, totalPages);

  const pagedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, safePage, pageSize]);

  const startItem = items.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, items.length);

  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, i) => i + 1),
    [totalPages]
  );

  const goPrev = () => setCurrentPage((prev) => Math.max(1, prev - 1));
  const goNext = () => setCurrentPage((prev) => Math.min(totalPages, prev + 1));

  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, resetDeps);

  return {
    currentPage: safePage,
    totalPages,
    pagedItems,
    totalItems: items.length,
    startItem,
    endItem,
    setCurrentPage,
    goNext,
    goPrev,
    pageNumbers,
  };
}
