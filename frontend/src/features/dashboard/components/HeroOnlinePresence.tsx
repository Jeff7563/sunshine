import { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import type { PresenceUser, UserStatus } from '@/regionAPI/presence/queries';
import {
  getPresenceInitials,
  isSamePresencePerson,
  resolvePresenceIdentity,
} from '@/regionAPI/presence/utils/presenceDisplay';

const MAX_VISIBLE = 4;

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; pulse: boolean }> = {
  viewing: { label: 'กำลังดูข้อมูล', color: '#22c55e', pulse: true },
  editing: { label: 'กำลังแก้ไข...', color: '#f59e0b', pulse: true },
  saving: { label: 'กำลังบันทึก...', color: '#3b82f6', pulse: true },
  approving: { label: 'กำลังกดอนุมัติ...', color: '#8b5cf6', pulse: true },
};

function createFallbackPresenceUser(id: string, name: string): PresenceUser {
  const now = Date.now();
  return {
    id,
    name,
    status: 'viewing',
    avatar_color: '#3b82f6',
    updated_at: now,
    updatedAt: now,
  };
}

type Props = {
  users: PresenceUser[];
  myId: string;
  myCode?: string;
  myDisplayName?: string;
  brandColor: string;
};

function PresenceAvatar({
  user,
  isMe,
  myCode,
  myDisplayName,
  brandColor,
}: {
  user: PresenceUser;
  isMe: boolean;
  myCode?: string;
  myDisplayName?: string;
  brandColor: string;
}) {
  const cfg = STATUS_CONFIG[user.status as UserStatus] ?? STATUS_CONFIG.viewing;
  const identity = resolvePresenceIdentity(user, { isMe, myCode, myDisplayName });

  return (
    <div className="relative group cursor-default transition-transform hover:scale-110 hover:z-20">
      <div
        className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-black shadow-sm select-none"
        style={{ backgroundColor: brandColor }}
      >
        {getPresenceInitials(identity)}
      </div>
      <span className="absolute bottom-0 right-0 flex h-2.5 w-2.5">
        {cfg.pulse && (
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: cfg.color }}
          />
        )}
        <span
          className="relative inline-flex rounded-full h-2.5 w-2.5 border-2 border-white"
          style={{ backgroundColor: cfg.color }}
        />
      </span>
      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 flex flex-col items-center">
        <div className="bg-slate-800 text-white text-xs rounded-lg py-1.5 px-3 whitespace-nowrap shadow-xl flex flex-col items-center gap-1">
          <span className="font-bold text-slate-100">
            {identity.code && identity.code !== identity.displayName ? (
              <>
                <span className="text-lime-300">{identity.code}</span>
                {' '}
                {identity.displayName}
              </>
            ) : (
              identity.displayName
            )}
          </span>
          <div className="flex items-center gap-1.5 bg-slate-700/50 rounded-full px-2 py-0.5 mt-0.5">
            <span className="block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cfg.color }} />
            <span className="text-[10px] text-slate-300 font-medium">{cfg.label}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroOnlinePresence({
  users,
  myId,
  myCode,
  myDisplayName,
  brandColor,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);

  const allUsers = useMemo(() => {
    if (users.length > 0) return users;

    return [
      createFallbackPresenceUser(myId, myDisplayName || myCode || 'Me'),
    ];
  }, [users, myId, myCode, myDisplayName]);

  const visibleUsers = allUsers.slice(0, MAX_VISIBLE);
  const showPlus = allUsers.length >= 5;

  if (allUsers.length === 0) return null;

  return (
    <>
      <div className="flex -space-x-2 items-center">
        {visibleUsers.map((user) => {
          const isMe = isSamePresencePerson(user, { myId, myCode, myDisplayName });
          return (
          <PresenceAvatar
            key={user.id}
            user={user}
            isMe={isMe}
            myCode={myCode}
            myDisplayName={myDisplayName}
            brandColor={brandColor}
          />
          );
        })}
        {showPlus && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-8 h-8 rounded-full border-2 border-white bg-zinc-200 flex items-center justify-center text-zinc-600 text-sm font-black shadow-sm hover:bg-zinc-300 transition-colors z-10 relative cursor-pointer"
            title="ดูผู้ใช้ออนไลน์ทั้งหมด"
          >
            +
          </button>
        )}
      </div>

      <DetailModalShell
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="ผู้ใช้ออนไลน์"
        subtitle={`${allUsers.length} คนกำลังใช้งานระบบ`}
        icon={<Users className="w-5 h-5" />}
        widthClass="max-w-[min(448px,94vw)]"
      >
        <ul className="divide-y divide-zinc-100">
          {allUsers.map((user) => {
            const cfg = STATUS_CONFIG[user.status as UserStatus] ?? STATUS_CONFIG.viewing;
            const isMe = isSamePresencePerson(user, { myId, myCode, myDisplayName });
            const identity = resolvePresenceIdentity(user, { isMe, myCode, myDisplayName });
            const hasDistinctCode = Boolean(identity.code && identity.code !== identity.displayName);

            return (
              <li key={user.id} className="flex items-center gap-3 py-3 px-1">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black shrink-0"
                  style={{ backgroundColor: brandColor }}
                >
                  {getPresenceInitials(identity)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-zinc-800 truncate">
                    {hasDistinctCode && (
                      <span className="text-zinc-500 font-medium mr-1.5">{identity.code}</span>
                    )}
                    {identity.displayName}
                    {isMe && <span className="text-zinc-400 font-normal ml-1">(คุณ)</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cfg.color }} />
                  <span className="text-xs text-zinc-500">{cfg.label}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </DetailModalShell>
    </>
  );
}
