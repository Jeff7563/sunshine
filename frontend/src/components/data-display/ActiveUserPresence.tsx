/**
 * ActiveUserPresence — UI Component
 * แสดงรายชื่อผู้ใช้งานที่ active ในหน้านี้แบบ real-time
 * 💡 คู่มือการนำไปใช้: โปรดอ่านที่ md/USE_PRESENCE_GUIDE.md
 */
import React, { useState } from 'react';
import type { PresenceUser, UserStatus } from '../../regionAPI/presence/hook';
import { BodyText } from './Typography';

interface ActiveUserPresenceProps {
    users: PresenceUser[];
    myId: string;
}

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; pulse: boolean }> = {
    viewing:   { label: 'กำลังดูข้อมูล',     color: '#22c55e', pulse: false },
    editing:   { label: 'กำลังแก้ไข...',     color: '#f59e0b', pulse: true  },
    saving:    { label: 'กำลังบันทึก...',    color: '#3b82f6', pulse: true  },
    approving: { label: 'กำลังกดอนุมัติ...', color: '#8b5cf6', pulse: true  },
};

function getInitials(name: string): string {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

const ActiveUserPresence: React.FC<ActiveUserPresenceProps> = ({ users, myId }) => {
    const [expanded, setExpanded] = useState(false);

    if (users.length === 0) return null;

    const others = users.filter(u => u.id !== myId);
    const me = users.find(u => u.id === myId);
    const allUsers = me ? [me, ...others] : others;

    return (
        <div className="relative">
            {/* Collapsed — stacked avatars */}
            <button
                type="button"
                onClick={() => setExpanded(v => !v)}
                className="flex items-center gap-2 group"
                title="ดูผู้ใช้งานที่ online"
            >
                {/* Avatar stack */}
                <div className="flex -space-x-2">
                    {allUsers.slice(0, 4).map((u) => {
                        const cfg = STATUS_CONFIG[u.status];
                        return (
                            <div key={u.id} className="relative" title={`${u.name} — ${cfg.label}`}>
                                <div
                                    className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-black shadow-sm select-none"
                                    style={{ backgroundColor: u.avatar_color }}
                                >
                                    {getInitials(u.name)}
                                </div>
                                {/* Status dot */}
                                <span
                                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${cfg.pulse ? 'animate-pulse' : ''}`}
                                    style={{ backgroundColor: cfg.color }}
                                />
                            </div>
                        );
                    })}
                    {allUsers.length > 4 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-slate-500 text-[10px] font-black shadow-sm">
                            +{allUsers.length - 4}
                        </div>
                    )}
                </div>

                {/* Label */}
                <div className="hidden sm:flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <BodyText as="span" className="text-[11px] font-medium text-slate-500 group-hover:text-slate-700 transition-colors">
                        {allUsers.length} ออนไลน์
                    </BodyText>
                </div>
            </button>

            {/* Expanded panel */}
            {expanded && (
                <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 z-[200]" onClick={() => setExpanded(false)} />
                    <div className="absolute right-0 top-10 z-[201] w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in zoom-in-95 slide-in-from-top-2 duration-200">
                        {/* Header */}
                        <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <BodyText as="span" className="text-xs font-medium text-slate-700 uppercase tracking-widest block">ผู้ใช้งานในหน้านี้</BodyText>
                                <BodyText as="span" className="text-[10px] text-slate-400 mt-0.5 block">อัปเดตแบบ real-time</BodyText>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <BodyText as="span" className="text-[11px] font-medium text-green-600">{allUsers.length} online</BodyText>
                            </div>
                        </div>

                        {/* User list */}
                        <div className="divide-y divide-slate-50 max-h-80 overflow-y-auto">
                            {allUsers.map((u) => {
                                const cfg = STATUS_CONFIG[u.status];
                                const isMe = u.id === myId;
                                return (
                                    <div key={u.id} className={`flex items-center gap-3 px-4 py-3 ${isMe ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'} transition-colors`}>
                                        {/* Avatar */}
                                        <div className="relative shrink-0">
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-black shadow-sm"
                                                style={{ backgroundColor: u.avatar_color }}
                                            >
                                                {getInitials(u.name)}
                                            </div>
                                            <span
                                                className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${cfg.pulse ? 'animate-pulse' : ''}`}
                                                style={{ backgroundColor: cfg.color }}
                                            />
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5">
                                                <BodyText as="span" className="text-sm font-medium text-slate-800 truncate">{u.name}</BodyText>
                                                {isMe && (
                                                    <span className="text-[9px] font-medium text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded-full uppercase tracking-widest shrink-0">
                                                        คุณ
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2 mt-0.5 opacity-75">
                                                {(u.company_name || u.department_name) ? (
                                                    <BodyText as="span" className="text-[10px] text-slate-500 truncate">
                                                        {[u.department_name, u.company_name].filter(Boolean).join(' • ')}
                                                    </BodyText>
                                                ) : (
                                                    <BodyText as="span" className="text-[10px] text-slate-500">
                                                        {u.id === myId ? '(คุณ)' : 'กำลังเชื่อมต่อ...'}
                                                    </BodyText>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-1.5 mt-1">
                                                <span
                                                    className="w-1.5 h-1.5 rounded-full shrink-0"
                                                    style={{ backgroundColor: cfg.color }}
                                                />
                                                <BodyText as="span" className="text-[11px] text-slate-500 truncate">{cfg.label}</BodyText>
                                            </div>
                                        </div>

                                        {/* Time */}
                                        <span className="text-[10px] text-slate-300 shrink-0">
                                            {Math.round((Date.now() - u.updatedAt) / 1000)}s
                                        </span>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Footer */}
                        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100">
                            <BodyText as="p" className="text-[10px] text-slate-400 text-center font-medium">
                                ข้อมูลอัปเดตทุก 4 วินาที
                            </BodyText>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default ActiveUserPresence;
