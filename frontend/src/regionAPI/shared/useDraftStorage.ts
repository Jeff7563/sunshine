import { useCallback } from 'react';
import { useLocalStorageState } from './useLocalStorageState';

export interface DraftRecord<T> {
  id: string;
  draftName: string;
  savedAt: string;
  ownerName: string;
  payload: T;
}

export function useDraftStorage<T>(storageKey: string) {
  const [drafts, setDrafts] = useLocalStorageState<DraftRecord<T>[]>(storageKey, []);

  const saveDraft = useCallback(
    (id: string, draftName: string, payload: T, ownerName = '') => {
      const record: DraftRecord<T> = { id, draftName, savedAt: new Date().toISOString(), ownerName, payload };
      setDrafts((prev) => [record, ...prev.filter((d) => d.id !== id)]);
    },
    [setDrafts],
  );

  const loadDraft = useCallback(
    (id: string): DraftRecord<T> | undefined => drafts.find((d) => d.id === id),
    [drafts],
  );

  const deleteDraft = useCallback(
    (id: string) => {
      setDrafts((prev) => prev.filter((d) => d.id !== id));
    },
    [setDrafts],
  );

  return { drafts, saveDraft, loadDraft, deleteDraft };
}
