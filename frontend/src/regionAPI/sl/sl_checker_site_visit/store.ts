import type { ProductSalesRequest, SiteVisitTask } from './types';
// ⚠️ TEMP MOCK — ตั้งเป็น [] หลังตรวจ UI เสร็จ (และลบ mockRequests.ts / mockTasks.ts)
import { MOCK_PRODUCT_REQUESTS } from './mockRequests';
import { MOCK_SITE_VISIT_TASKS } from './mockTasks';

let requests: ProductSalesRequest[] = [...MOCK_PRODUCT_REQUESTS];
let tasks: SiteVisitTask[] = [...MOCK_SITE_VISIT_TASKS];
let results: unknown[] = [];

const listeners = new Set<() => void>();

const notify = () => {
  listeners.forEach((listener) => listener());
};

export const checkerStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getRequests: () => requests,
  setRequests: (next: ProductSalesRequest[]) => {
    requests = next;
    notify();
  },

  getTasks: () => tasks,
  setTasks: (next: SiteVisitTask[]) => {
    tasks = next;
    notify();
  },

  getResults: () => results,
  setResults: (next: unknown[]) => {
    results = next;
    notify();
  },
};

export const upsertCheckerTask = (task: SiteVisitTask) => {
  const current = checkerStore.getTasks();
  const exists = current.some((item) => item.id === task.id);
  checkerStore.setTasks(
    exists ? current.map((item) => (item.id === task.id ? task : item)) : [...current, task],
  );
};

export const appendCheckerResult = (result: unknown) => {
  checkerStore.setResults([...checkerStore.getResults(), result]);
};

export const updateCheckerTaskStatus = (taskId: string, status: SiteVisitTask['status']) => {
  const current = checkerStore.getTasks();
  const exists = current.some((item) => String(item.id) === taskId);
  const updated = current.map((item) => (String(item.id) === taskId ? { ...item, status } : item));
  checkerStore.setTasks(exists ? updated : [...updated, { ...current.find((t) => String(t.id) === taskId)!, status }]);
};
