import { useState, useMemo } from 'react';

import type { ProductSalesRequest } from '../types';

export function useProductRequests() {
  const [requests, setRequests] = useState<ProductSalesRequest[]>(() => {
    try {
      const raw = localStorage.getItem('checker:requests');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === 'pending_review'),
    [requests]
  );

  const refreshRequests = () => {
    try {
      const raw = localStorage.getItem('checker:requests');
      setRequests(raw ? JSON.parse(raw) : []);
    } catch {
      setRequests([]);
    }
  };

  return { requests, pendingRequests, refreshRequests };
}
