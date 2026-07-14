/**
 * ActiveUserPresence — UI Component
 * แสดงรายชื่อผู้ใช้งานที่ active ในหน้านี้แบบ real-time
 * 💡 คู่มือการนำไปใช้: โปรดอ่านที่ md/USE_PRESENCE_GUIDE.md
 */
import React, { useState } from 'react';
import type { PresenceUser, UserStatus } from '../../regionAPI/presence/queries';
import { enrichPresenceUser } from '../../regionAPI/presence/utils/presenceDisplay';
import { useEmployeeCodeLookup } from '../../regionAPI/presence/utils/useEmployeeCodeLookup';

interface ActiveUserPresenceProps {
    users: PresenceUser[];
    myId: string;
    myCode?: string;
}

const STATUS_CONFIG: Record<UserStatus, { label: string; color: string; pulse: boolean }> = {
    viewing:   { label: 'กำลังดูข้อมูล',     color: '#22c55e', pulse: true  },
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

function parseNameAndCode(user: PresenceUser, myId: string, myCode?: string) {
    const rawName = user.name || '';
    const bracketMatch = rawName.trim().match(/^\[([^\]]+)\]\s*(.+)$/);
    
    let code = user.employee_code || '';
    let name = rawName;
    
    if (bracketMatch && bracketMatch[1] && bracketMatch[2]) {
        code = bracketMatch[1].trim();
        name = bracketMatch[2].trim();
    }
    
    if (!code && user.id === myId && myCode) {
        code = myCode;
    }
    
    return {
        code: code || user.id,
        name: name
    };
}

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

const ActiveUserPresence: React.FC<ActiveUserPresenceProps> = ({ users, myId, myCode }) => {
    const [expanded, setExpanded] = useState(false);
    const employeeLookup = useEmployeeCodeLookup();

    const fallbackMe = createFallbackPresenceUser(myId, myCode || 'Me');
    // เติม employee_code ให้ user ที่ presence record ไม่มีค่านี้ (เช่น client เก่ายังไม่ reload หลัง
    // deploy ทำให้ heartbeat ไม่ส่ง employee_code) โดยจับคู่ชื่อกับ rbacAPI.listUsers() แทน — กันไม่ให้
    // tooltip fallback ไปโชว์ u.id ดิบ (session/internal id ของ backend ไม่ใช่รหัสพนักงานจริง)
    const displayUsers = (users.length > 0 ? users : [fallbackMe])
        .map((u) => enrichPresenceUser(u, employeeLookup));

    const others = displayUsers.filter(u => u.id !== myId);
    const me = displayUsers.find(u => u.id === myId) ?? fallbackMe;
    const allUsers = [me, ...others];

    const showUsers = expanded ? allUsers : allUsers.slice(0, 5);
    const hasMore = !expanded && allUsers.length > 5;

    return (
        <div className="relative flex items-center">
            {/* Avatar stack */}
            <div className="flex -space-x-2">
                {showUsers.map((u) => {
                    const cfg = STATUS_CONFIG[u.status as UserStatus] ?? STATUS_CONFIG.viewing;
                    const parsed = parseNameAndCode(u, myId, myCode);
                    return (
                        <div key={u.id} className="relative group cursor-pointer transition-transform hover:scale-110 hover:z-20">
                            <div
                                className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-white text-[10px] font-black shadow-sm select-none transition-colors"
                                style={{ backgroundColor: 'var(--color-primary-500)' }}
                            >
                                {getInitials(parsed.name)}
                            </div>
                            <span className="absolute bottom-0 right-0 flex h-2.5 w-2.5">
                                {cfg.pulse && <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: cfg.color }}></span>}
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 border-2 border-white" style={{ backgroundColor: cfg.color }}></span>
                            </span>
                            
                            {/* Beautiful Tooltip */}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 flex flex-col items-center">
                                <div className="bg-slate-800 text-white text-xs rounded-lg py-1.5 px-3 whitespace-nowrap shadow-xl flex flex-col items-center gap-1">
                                    <span className="font-bold text-slate-100">
                                        <span className="text-primary-300 mr-1">{parsed.code}</span>
                                        | {parsed.name}
                                    </span>
                                    <div className="flex items-center gap-1.5 bg-slate-700/50 rounded-full px-2 py-0.5 mt-0.5">
                                        <span className="block h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cfg.color }}></span>
                                        <span className="text-[10px] text-slate-300 font-medium">{cfg.label}</span>
                                    </div>
                                </div>
                                <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-transparent border-b-slate-800 -mt-[37px]"></div>
                            </div>
                        </div>
                    );
                })}
                {hasMore && (
                    <button
                        type="button"
                        onClick={() => setExpanded(true)}
                        className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-slate-500 text-[10px] font-black shadow-sm hover:bg-slate-300 transition-colors z-10 relative cursor-pointer"
                        title="ดูทั้งหมด"
                    >
                        +{allUsers.length - 5}
                    </button>
                )}
            </div>
        </div>
    );
};

export default ActiveUserPresence;
