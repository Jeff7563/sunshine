import { useState, useMemo } from 'react';

import type { SiteVisitTask } from '../types';

export function useSiteVisitTasks(staffId?: string) {
  const [allTasks, setAllTasks] = useState<SiteVisitTask[]>(() => {
    try {
      const raw = localStorage.getItem('checker:tasks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const myTasks = useMemo(() => {
    if (!staffId) return allTasks;
    return allTasks.filter((t) => t.assignedTo === staffId);
  }, [allTasks, staffId]);

  const refreshTasks = () => {
    try {
      const raw = localStorage.getItem('checker:tasks');
      setAllTasks(raw ? JSON.parse(raw) : []);
    } catch {
      setAllTasks([]);
    }
  };

  return {
    allTasks,
    myTasks,
    refreshTasks
  };
}
