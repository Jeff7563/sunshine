import { SectionTitle } from '@/components';
import { TbSearch, TbShield, TbUsers } from 'react-icons/tb';
import type { MgmtUser } from '../../types/permission.types';

const MAX_VISIBLE_ROLES = 2;

type UserSelectorPanelProps = {
  users: MgmtUser[];
  selectedUkhId: number | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectUser: (ukhId: number) => void;
};

const getInitials = (user: MgmtUser) => {
  const first = user.acc_fname.trim().charAt(0);
  const last = user.acc_lname.trim().charAt(0);
  const initials = `${first}${last}`.toUpperCase();
  return initials || user.acc_user.charAt(0).toUpperCase() || '?';
};

const roleTone = (code: string, active: boolean) => {
  const key = code.toUpperCase();
  if (active) {
    if (key.includes('ADMIN') || key.includes('SUPER')) return 'bg-white/20 text-white ring-white/25';
    if (key.includes('DEVOPS')) return 'bg-sky-300/25 text-sky-100 ring-sky-200/30';
    if (key.includes('VIEW')) return 'bg-slate-200/20 text-slate-100 ring-slate-200/25';
    return 'bg-primary-300/25 text-primary-50 ring-primary-200/30';
  }
  if (key.includes('ADMIN') || key.includes('SUPER')) return 'bg-violet-50 text-violet-700 ring-violet-200/80';
  if (key.includes('DEVOPS')) return 'bg-sky-50 text-sky-700 ring-sky-200/80';
  if (key.includes('VIEW')) return 'bg-slate-100 text-slate-600 ring-slate-200/80';
  return 'bg-primary-50 text-primary-700 ring-primary-200/80';
};

export const UserSelectorPanel = ({
  users,
  selectedUkhId,
  search,
  onSearchChange,
  onSelectUser,
}: UserSelectorPanelProps) => {
  return (
    <aside className="flex max-h-[calc(100vh-12rem)] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <header className="shrink-0 border-b border-slate-100 bg-gradient-to-br from-slate-50 to-white px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white shadow-sm">
              <TbUsers size={16} />
            </div>
            <div>
              <SectionTitle className="text-sm font-semibold text-slate-900">ผู้ใช้ในระบบ</SectionTitle>
              <p className="text-[11px] text-slate-500">เลือกเพื่อจัดการสิทธิ์</p>
            </div>
          </div>
          <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
            {users.length}
          </span>
        </div>

        <label className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm transition focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-500/20">
          <TbSearch size={15} className="shrink-0 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ค้นหาชื่อ, รหัส หรือ role..."
            className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </label>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {users.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-10 text-center">
            <TbUsers size={28} className="mb-2 text-slate-300" />
            <p className="text-sm font-medium text-slate-600">ไม่พบผู้ใช้</p>
            <p className="mt-1 text-xs text-slate-400">ลองเปลี่ยนคำค้นหา</p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {users.map((user) => {
              const active = user.ukh_id === selectedUkhId;
              const visibleRoles = user.roles.slice(0, MAX_VISIBLE_ROLES);
              const hiddenRoleCount = Math.max(0, user.roles.length - MAX_VISIBLE_ROLES);

              return (
                <li key={user.ukh_id}>
                  <button
                    type="button"
                    onClick={() => onSelectUser(user.ukh_id)}
                    className={[
                      'group relative w-full rounded-xl border px-3 py-2.5 text-left transition',
                      active
                        ? 'border-primary-300 bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/20'
                        : 'border-transparent bg-slate-50/80 hover:border-slate-200 hover:bg-white hover:shadow-sm',
                    ].join(' ')}
                  >
                    {active && (
                      <span className="absolute bottom-2.5 right-2.5 h-2 w-2 rounded-full bg-white shadow-sm" />
                    )}

                    <div className="flex items-start gap-2.5">
                      <span
                        className={[
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold tracking-tight',
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-white text-primary-600 shadow-sm ring-1 ring-slate-200/80',
                        ].join(' ')}
                      >
                        {getInitials(user)}
                      </span>

                      <div className="min-w-0 flex-1 pr-3">
                        <p className={`truncate text-sm font-semibold leading-tight ${active ? 'text-white' : 'text-slate-900'}`}>
                          {user.acc_fname} {user.acc_lname}
                        </p>
                        <p className={`mt-0.5 truncate font-mono text-[11px] ${active ? 'text-primary-100' : 'text-slate-500'}`}>
                          {user.acc_user}
                        </p>

                        <div className="mt-2 flex items-center gap-1">
                          <TbShield size={12} className={active ? 'text-primary-100' : 'text-slate-400'} />
                          {user.roles.length > 0 ? (
                            <div className="flex min-w-0 flex-1 flex-wrap gap-1">
                              {visibleRoles.map((roleCode) => (
                                <span
                                  key={roleCode}
                                  className={[
                                    'inline-flex max-w-[5.5rem] truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset',
                                    roleTone(roleCode, active),
                                  ].join(' ')}
                                  title={roleCode}
                                >
                                  {roleCode}
                                </span>
                              ))}
                              {hiddenRoleCount > 0 && (
                                <span
                                  className={[
                                    'rounded-md px-1.5 py-0.5 text-[10px] font-medium',
                                    active ? 'bg-white/15 text-primary-50' : 'bg-slate-200/80 text-slate-600',
                                  ].join(' ')}
                                >
                                  +{hiddenRoleCount}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className={`text-[10px] ${active ? 'text-primary-100/90' : 'text-slate-400'}`}>
                              ยังไม่มี role
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
};
