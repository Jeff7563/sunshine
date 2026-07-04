import { useMemo, useSyncExternalStore } from 'react';

import { checkerStore } from '../store';
import type { SiteVisitTask } from '../types';

export function useSiteVisitTasks(staffId?: string) {
  const allTasks = useSyncExternalStore(
    checkerStore.subscribe,
    checkerStore.getTasks,
    checkerStore.getTasks,
  );

  const myTasks = useMemo(() => {
    if (!staffId) return allTasks;
    return allTasks.filter((t) => t.assignedTo === staffId);
  }, [allTasks, staffId]);

  const refreshTasks = () => {
    checkerStore.setTasks([...checkerStore.getTasks()]);
  };

  return {
    allTasks,
    myTasks,
    refreshTasks,
  };
}

export function updateSiteVisitTasks(updater: (prev: SiteVisitTask[]) => SiteVisitTask[]) {
  checkerStore.setTasks(updater(checkerStore.getTasks()));
}
