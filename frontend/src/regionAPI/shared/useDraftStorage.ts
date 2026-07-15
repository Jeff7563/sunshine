import { useCallback } from 'react';
import { useLocalStorageState } from './useLocalStorageState';

export const DRAFT_STATUS_PENDING = 'รอดำเนินการ';

export interface DraftRecord<T> {
  id: string;
  draftName: string;
  savedAt: string;
  ownerName: string;
  status: string;
  payload: T;
}

interface DraftOwnerAccount {
  acc_user?: string | null;
  acc_fname?: string | null;
  acc_lname?: string | null;
}

/** รหัสพนักงาน + ชื่อ-นามสกุล (ไม่มีคำนำหน้า เพราะระบบยังไม่มีตาราง map คำนำหน้าเป็นข้อความ) */
export function formatDraftOwnerName(account: DraftOwnerAccount | null | undefined): string {
  if (!account) return 'system';
  const fullName = `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim();
  const code = account.acc_user?.trim();
  if (code && fullName) return `${code} ${fullName}`;
  return code || fullName || 'system';
}

export function useDraftStorage<T>(storageKey: string) {
  const [drafts, setDrafts] = useLocalStorageState<DraftRecord<T>[]>(storageKey, []);

  const saveDraft = useCallback(
    (id: string, draftName: string, payload: T, ownerName = '') => {
      const record: DraftRecord<T> = {
        id,
        draftName,
        savedAt: new Date().toISOString(),
        ownerName,
        status: DRAFT_STATUS_PENDING,
        payload,
      };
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
