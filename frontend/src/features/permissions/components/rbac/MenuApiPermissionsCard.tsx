import type { ActionColumn, CombinedPermissionRow, SaveSummary } from '../../types/rbac.types';
import { MenuApiPermissionRow } from './MenuApiPermissionRow';
import { PermissionCard } from './PermissionCard';
import { PermissionCheckbox } from './PermissionCheckbox';
import { PermissionCheckboxSlot } from './PermissionCheckboxSlot';
import { PERM_MENU_COL, PERM_TABLE, permActionColClass } from './permissionTableStyles';

type MenuApiPermissionsCardProps = {
  loading: boolean;
  combinedRows: CombinedPermissionRow[];
  actionColumns: ActionColumn[];
  permissionCodeToId: Map<string, number>;
  draftVisibility: Record<string, boolean>;
  draftActions: Record<string, boolean>;
  saveErrorByKey: Record<string, string>;
  lastSaveSummary: SaveSummary | null;
  combinedDraftCount: number;
  savingVisibility: boolean;
  savingActions: boolean;
  onClearDrafts: () => void;
  onSave: () => Promise<void>;
  onToggleVisibilityDraft: (menuId: number, permissionId: number, nextAllow: boolean) => void;
  onToggleActionDraft: (menuId: number, permissionId: number, nextAllow: boolean) => void;
  selectAllPermissions: (nextAllow: boolean) => void;
  visibilityColumnState: { togglable: number; all: boolean; some: boolean };
  actionColumnStates: Map<string, { togglable: number; all: boolean; some: boolean }>;
  onToggleVisibilityColumn: () => void;
  onToggleActionColumn: (actionCode: string) => void;
};

export const MenuApiPermissionsCard = ({
  loading,
  combinedRows,
  actionColumns,
  permissionCodeToId,
  draftVisibility,
  draftActions,
  saveErrorByKey,
  lastSaveSummary,
  combinedDraftCount,
  savingVisibility,
  savingActions,
  onClearDrafts,
  onSave,
  onToggleVisibilityDraft,
  onToggleActionDraft,
  selectAllPermissions,
  visibilityColumnState,
  actionColumnStates,
  onToggleVisibilityColumn,
  onToggleActionColumn,
}: MenuApiPermissionsCardProps) => {
  const saving = savingVisibility || savingActions;

  return (
    <PermissionCard title="Menu + API Permissions" description="กำหนดการเห็นเมนูและ action API ในตารางเดียว">
      <div className="mb-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 sm:flex-row sm:items-center sm:justify-between">
        <span>มีรายการรอบันทึก {combinedDraftCount} รายการ — ติ๊กได้ทันที กดบันทึกครั้งเดียวเมื่อเสร็จ</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectAllPermissions(true)}
            disabled={saving || combinedRows.length === 0}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            เลือกทั้งหมด
          </button>
          <button
            type="button"
            onClick={() => selectAllPermissions(false)}
            disabled={saving || combinedRows.length === 0}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            ยกเลิกทั้งหมด
          </button>
          <button
            type="button"
            onClick={onClearDrafts}
            disabled={combinedDraftCount === 0 || saving}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            ล้าง
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={combinedDraftCount === 0 || saving}
            className="rounded-md bg-primary-500 px-2 py-1 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>

      {lastSaveSummary && (
        <div className="mb-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
          บันทึกล่าสุด: สำเร็จ {lastSaveSummary.success} รายการ, ไม่สำเร็จ {lastSaveSummary.failed} รายการ
        </div>
      )}

      {loading ? (
        <div className="flex h-24 items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
        </div>
      ) : (
        <div className="max-h-[24rem] overflow-auto">
          <table className={PERM_TABLE}>
            <thead className="text-xs text-slate-600">
              <tr className="border-b border-slate-100">
                <th rowSpan={2} className={`${PERM_MENU_COL} align-bottom font-medium`}>เมนู</th>
                <th className={`${permActionColClass()} pb-1.5 pt-2.5 font-medium`}>เห็นเมนู</th>
                {actionColumns.map((col) => (
                  <th key={col.actionCode} className={`${permActionColClass()} pb-1.5 pt-2.5 font-medium`}>
                    {col.label}
                  </th>
                ))}
              </tr>
              <tr className="border-b border-slate-200">
                <th className={`${permActionColClass()} pb-2.5 pt-0.5`}>
                  <PermissionCheckboxSlot
                    checkbox={(
                      <PermissionCheckbox
                        checked={visibilityColumnState.all}
                        ref={(el: HTMLInputElement | null) => {
                          if (el) el.indeterminate = visibilityColumnState.some;
                        }}
                        disabled={saving || visibilityColumnState.togglable === 0}
                        onChange={onToggleVisibilityColumn}
                        title="เลือกทั้งคอลัมน์"
                      />
                    )}
                  />
                </th>
                {actionColumns.map((col) => {
                  const colState = actionColumnStates.get(col.actionCode);
                  return (
                    <th key={col.actionCode} className={`${permActionColClass()} pb-2.5 pt-0.5`}>
                      <PermissionCheckboxSlot
                        checkbox={(
                          <PermissionCheckbox
                            checked={colState?.all ?? false}
                            ref={(el: HTMLInputElement | null) => {
                              if (el) el.indeterminate = colState?.some ?? false;
                            }}
                            disabled={saving || (colState?.togglable ?? 0) === 0}
                            onChange={() => onToggleActionColumn(col.actionCode)}
                            title={`เลือกทั้งคอลัมน์ ${col.label}`}
                          />
                        )}
                      />
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {combinedRows.map((row) => (
                <MenuApiPermissionRow
                  key={row.menu_id}
                  row={row}
                  actionColumns={actionColumns}
                  permissionCodeToId={permissionCodeToId}
                  draftVisibility={draftVisibility}
                  draftActions={draftActions}
                  saveErrorByKey={saveErrorByKey}
                  saving={saving}
                  onToggleVisibilityDraft={onToggleVisibilityDraft}
                  onToggleActionDraft={onToggleActionDraft}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PermissionCard>
  );
};
