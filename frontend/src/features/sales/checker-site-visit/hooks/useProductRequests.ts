import { useState, useMemo } from 'react';
// Mock data removed - use API instead

const MOCK_REQUESTS: any[] = [];
import type { ProductSalesRequest } from '../types';

export function useProductRequests() {
  const [requests, setRequests] = useState<ProductSalesRequest[]>(() => {
    try {
      const raw = localStorage.getItem('checker:requests');
      return raw ? JSON.parse(raw) : MOCK_REQUESTS;
    } catch {
      return MOCK_REQUESTS;
    }
  });

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === 'pending_review'),
    [requests]
  );

  const refreshRequests = () => {
    try {
      const raw = localStorage.getItem('checker:requests');
      setRequests(raw ? JSON.parse(raw) : MOCK_REQUESTS);
    } catch {
      setRequests(MOCK_REQUESTS);
    }
  };

  return { requests, pendingRequests, refreshRequests };
}
