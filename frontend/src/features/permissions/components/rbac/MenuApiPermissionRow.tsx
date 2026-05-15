import { memo } from 'react';
import { TbLock } from 'react-icons/tb';
import type { ActionColumn, CombinedPermissionRow } from '../../types/rbac.types';
import { PermissionCheckboxSlot } from './PermissionCheckboxSlot';
import { PERM_MENU_COL, permActionColClass } from './permissionTableStyles';

type MenuApiPermissionRowProps = {
  row: CombinedPermissionRow;
  actionColumns: ActionColumn[];
  permissionCodeToId: Map<string, number>;
  draftVisibility: Record<string, boolean>;
  draftActions: Record<string, boolean>;
  saveErrorByKey: Record<string, string>;
  saving: boolean;
  onToggleVisibilityDraft: (menuId: number, permissionId: number, nextAllow: boolean) => void;
  onToggleActionDraft: (menuId: number, permissionId: number, nextAllow: boolean) => void;
};

function rowDraftKeys(row: CombinedPermissionRow): string[] {
  const keys: string[] = [];
  const visibility = row.visibility;
  if (visibility?.permission_id) {
    keys.push(`${visibility.menu_id}-${visibility.permission_id}`);
  }
  for (const item of row.byAction.values()) {
    keys.push(`${row.menu_id}-${item.permission_id}`);
  }
  return keys;
}

function draftSliceForRow(
  row: CombinedPermissionRow,
  draftVisibility: Record<string, boolean>,
  draftActions: Record<string, boolean>,
  saveErrorByKey: Record<string, string>,
): string {
  const keys = rowDraftKeys(row);
  const parts = keys.map((key) => {
    const vis = key in draftVisibility ? `v:${draftVisibility[key]}` : '';
    const act = key in draftActions ? `a:${draftActions[key]}` : '';
    const err = saveErrorByKey[key] ? 'e:1' : '';
    return `${key}|${vis}|${act}|${err}`;
  });
  return parts.join(';');
}

function areMenuApiPermissionRowPropsEqual(
  prev: MenuApiPermissionRowProps,
  next: MenuApiPermissionRowProps,
): boolean {
  if (prev.row !== next.row) return false;
  if (prev.saving !== next.saving) return false;
  if (prev.actionColumns !== next.actionColumns) return false;
  if (prev.permissionCodeToId !== next.permissionCodeToId) return false;
  if (prev.onToggleVisibilityDraft !== next.onToggleVisibilityDraft) return false;
  if (prev.onToggleActionDraft !== next.onToggleActionDraft) return false;

  return draftSliceForRow(prev.row, prev.draftVisibility, prev.draftActions, prev.saveErrorByKey)
    === draftSliceForRow(next.row, next.draftVisibility, next.draftActions, next.saveErrorByKey);
}

export const MenuApiPermissionRow = memo(function MenuApiPermissionRow({
  row,
  actionColumns,
  permissionCodeToId,
  draftVisibility,
  draftActions,
  saveErrorByKey,
  saving,
  onToggleVisibilityDraft,
  onToggleActionDraft,
}: MenuApiPermissionRowProps) {
  const visibility = row.visibility;

  return (
    <tr>
      <td className={PERM_MENU_COL}>
        <p className="font-medium text-slate-900">{row.menu_name}</p>
        <p className="text-xs text-slate-500">{row.menu_code}</p>
      </td>

      <td className={`${permActionColClass('เห็นเมนู')} text-center`}>
        {!visibility ? (
          <span className="text-slate-400">-</span>
        ) : (
          <PermissionCheckboxSlot
            checkbox={(
              <input
                type="checkbox"
                checked={
                  (() => {
                    const draftKey = `${visibility.menu_id}-${visibility.permission_id ?? 0}`;
                    return draftKey in draftVisibility ? draftVisibility[draftKey] : visibility.can_view;
                  })()
                }
                disabled={
                  visibility.permission_id == null
                  || visibility.has_role_view
                  || saving
                }
                onChange={(e) => {
                  if (!visibility.permission_id) return;
                  onToggleVisibilityDraft(visibility.menu_id, visibility.permission_id, e.target.checked);
                }}
                className="h-4 w-4 rounded border-slate-300 accent-orange-500"
              />
            )}
            trailing={(
              <>
                {visibility.permission_id != null && saveErrorByKey[`${visibility.menu_id}-${visibility.permission_id}`] && (
                  <span
                    className="text-[10px] font-semibold text-red-600"
                    title={saveErrorByKey[`${visibility.menu_id}-${visibility.permission_id}`]}
                  >
                    !
                  </span>
                )}
                {visibility.has_role_view && <TbLock size={12} className="text-slate-500" />}
              </>
            )}
          />
        )}
      </td>

      {actionColumns.map((col) => {
        const item = row.byAction.get(col.actionCode);
        const fallbackPermissionId = permissionCodeToId.get(col.actionCode);
        if (!item && !fallbackPermissionId) {
          return <td key={col.actionCode} className={`${permActionColClass(col.label)} text-center text-slate-400`}>-</td>;
        }

        const permissionId = item?.permission_id ?? fallbackPermissionId ?? 0;
        const draftKey = `${row.menu_id}-${permissionId}`;
        const checked = draftKey in draftActions ? draftActions[draftKey] : (item?.is_allowed ?? false);

        return (
          <td key={col.actionCode} className={`${permActionColClass(col.label)} text-center`}>
            <PermissionCheckboxSlot
              checkbox={(
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={saving}
                  onChange={(e) => onToggleActionDraft(row.menu_id, permissionId, e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-orange-500"
                  title={item?.has_role_permission ? 'มีสิทธิ์จาก Role ร่วมด้วย' : 'สิทธิ์รายบุคคล'}
                />
              )}
              trailing={(
                <>
                  {saveErrorByKey[draftKey] && (
                    <span className="text-[10px] font-semibold text-red-600" title={saveErrorByKey[draftKey]}>!</span>
                  )}
                  {item?.has_role_permission && <TbLock size={12} className="text-slate-500" />}
                </>
              )}
            />
          </td>
        );
      })}
    </tr>
  );
}, areMenuApiPermissionRowPropsEqual);
