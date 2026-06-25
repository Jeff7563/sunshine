import { useState, useMemo } from 'react';
// Mock data removed - use API instead

const MOCK_TASKS: any[] = [];
import type { SiteVisitTask } from '../types';

export function useSiteVisitTasks(staffId?: string) {
  const [allTasks, setAllTasks] = useState<SiteVisitTask[]>(() => {
    try {
      const raw = localStorage.getItem('checker:tasks');
      const saved: SiteVisitTask[] = raw ? JSON.parse(raw) : [];
      const merged = [...MOCK_TASKS, ...saved];
      const seen = new Set<number>();
      return merged.filter((t) => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
    } catch {
      return MOCK_TASKS;
    }
  });

  const myTasks = useMemo(() => {
    if (!staffId) return allTasks;
    return allTasks.filter((t) => t.assignedTo === staffId);
  }, [allTasks, staffId]);

  const refreshTasks = () => {
    try {
      const raw = localStorage.getItem('checker:tasks');
      const saved: SiteVisitTask[] = raw ? JSON.parse(raw) : [];
      const merged = [...MOCK_TASKS, ...saved];
      const seen = new Set<number>();
      const result = merged.filter((t) => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
      setAllTasks(result);
    } catch {
      setAllTasks(MOCK_TASKS);
    }
  };

  return {
    allTasks,
    myTasks,
    refreshTasks
  };
}
