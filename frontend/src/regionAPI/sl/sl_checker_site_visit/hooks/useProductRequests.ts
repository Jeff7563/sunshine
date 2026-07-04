import { useMemo, useSyncExternalStore } from 'react';

import { checkerStore } from '../store';
import type { ProductSalesRequest } from '../types';

export function useProductRequests() {
  const requests = useSyncExternalStore(
    checkerStore.subscribe,
    checkerStore.getRequests,
    checkerStore.getRequests,
  );

  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === 'pending_review'),
    [requests],
  );

  const refreshRequests = () => {
    checkerStore.setRequests([...checkerStore.getRequests()]);
  };

  return { requests, pendingRequests, refreshRequests };
}

export function updateProductRequests(
  updater: (prev: ProductSalesRequest[]) => ProductSalesRequest[],
) {
  checkerStore.setRequests(updater(checkerStore.getRequests()));
}
